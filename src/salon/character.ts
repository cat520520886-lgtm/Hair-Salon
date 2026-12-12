import * as THREE from 'three';
import { CameraBoundsZone, ColliderBox } from './types';

export interface CharacterController {
  group: THREE.Group;
  setMoveInput: (moveX: number, moveZ: number) => void;
  addLookDelta: (deltaYaw: number, deltaPitch: number) => void;
  teleportTo: (position: [number, number, number], yaw: number) => void;
  update: (
    delta: number,
    colliders: ColliderBox[],
    cameraOccluders: THREE.Object3D[],
    cameraZones: CameraBoundsZone[],
    doorOpen: boolean,
    camera: THREE.PerspectiveCamera
  ) => {
    cameraDistance: number;
    zoneId: string;
  };
  dispose: () => void;
}

export function groundHeightAt(x: number, z: number): number {
  if (z < 2.0) {
    // Inside Hair Salon Sakura
    return 0.12;
  }
  if (z <= 6.5 || z >= 14.5) {
    // Sidewalks
    return 0.10;
  }
  // Asphalt road & crosswalk
  return 0.0;
}

export function createCharacterController(scene: THREE.Scene): CharacterController {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // --- Composite 10-Part Character Model (Pivot at bottom-center y = 0) ---
  const group = new THREE.Group();
  const bodyMeshGroup = new THREE.Group();
  group.add(bodyMeshGroup);

  const skinMat = track(new THREE.MeshStandardMaterial({ color: '#ecc8b0', roughness: 0.68, metalness: 0.02 }));
  const coatMat = track(new THREE.MeshStandardMaterial({ color: '#c8b69e', roughness: 0.78, metalness: 0.02 }));
  const knitMat = track(new THREE.MeshStandardMaterial({ color: '#2b2826', roughness: 0.85, metalness: 0.02 }));
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: '#393d45', roughness: 0.82, metalness: 0.03 }));
  const shoeMat = track(new THREE.MeshStandardMaterial({ color: '#221d1a', roughness: 0.48, metalness: 0.08 }));
  const hairMat = track(new THREE.MeshStandardMaterial({ color: '#241b17', roughness: 0.62, metalness: 0.05 }));
  const bagStrapMat = track(new THREE.MeshStandardMaterial({ color: '#6b452d', roughness: 0.45, metalness: 0.08 }));

  // Soft grounded contact shadow plane
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.42)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactTex = track(new THREE.CanvasTexture(shadowCanvas));
  const contactPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.74, 0.74)),
    track(
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        depthWrite: false,
      })
    )
  );
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.y = 0.012;
  group.add(contactPlane);

  // Articulated Legs
  const makeLeg = (xOffset: number) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.74, 0);

    const leg = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.068, 0.52, 6, 12)), pantsMat);
    leg.position.y = -0.32;
    leg.castShadow = true;
    hip.add(leg);

    const shoe = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.09, 0.22)), shoeMat);
    shoe.position.set(0, -0.69, 0.04);
    shoe.castShadow = true;
    hip.add(shoe);

    return hip;
  };

  const leftLeg = makeLeg(-0.105);
  const rightLeg = makeLeg(0.105);
  bodyMeshGroup.add(leftLeg, rightLeg);

  // Torso (inner knit + layered salon coat + crossbody strap accent)
  const knitCore = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.13, 0.54, 16)), knitMat);
  knitCore.position.y = 1.02;
  knitCore.castShadow = true;
  bodyMeshGroup.add(knitCore);

  const jacket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.165, 0.185, 0.52, 16)), coatMat);
  jacket.position.y = 0.99;
  jacket.scale.set(1.15, 1, 0.85);
  jacket.castShadow = true;
  bodyMeshGroup.add(jacket);

  const strap = new THREE.Mesh(track(new THREE.TorusGeometry(0.20, 0.016, 8, 24)), bagStrapMat);
  strap.position.set(0, 1.02, 0);
  strap.rotation.set(0.35, 0.3, 0.65);
  bodyMeshGroup.add(strap);

  // Articulated Arms
  const makeArm = (xOffset: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 1.22, 0);

    const sleeve = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.052, 0.40, 6, 10)), coatMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    shoulder.add(sleeve);

    const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.046, 10, 10)), skinMat);
    hand.position.y = -0.47;
    shoulder.add(hand);

    return shoulder;
  };

  const leftArm = makeArm(-0.225);
  const rightArm = makeArm(0.225);
  bodyMeshGroup.add(leftArm, rightArm);

  // Neck, Head & Layered Hair Silhouette
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.054, 0.11, 12)), skinMat);
  neck.position.y = 1.32;
  bodyMeshGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.46;

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.125, 18, 16)), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hairCrown = new THREE.Mesh(track(new THREE.SphereGeometry(0.134, 18, 14)), hairMat);
  hairCrown.position.set(0, 0.025, -0.018);
  hairCrown.scale.set(1.02, 0.98, 1.06);
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  const hairBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.16, 0.11)), hairMat);
  hairBack.position.set(0, -0.04, -0.09);
  headGroup.add(hairBack);

  bodyMeshGroup.add(headGroup);

  // Start facing -Z from front crosswalk edge looking cleanly at storefront
  group.position.set(-0.5, 0.10, 5.8);
  scene.add(group);

  // --- Movement & Third-Person Camera State ---
  let moveInputX = 0;
  let moveInputZ = 0;
  let camYaw = 0; // 0 = camera behind (+Z) looking toward -Z (into salon)
  let camPitch = 0.20;
  let currentCamDist = 2.55;
  let walkCycle = 0;
  let facingYaw = Math.PI; // model faces -Z when rotated Math.PI around Y

  // Reusable scratch math objects (Zero GC inside render loop)
  const _forward = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _moveVec = new THREE.Vector3();
  const _lookTarget = new THREE.Vector3();
  const _desiredCamPos = new THREE.Vector3();
  const _rayDir = new THREE.Vector3();
  const _raycaster = new THREE.Raycaster();

  function setMoveInput(mx: number, mz: number) {
    moveInputX = mx;
    moveInputZ = mz;
  }

  function addLookDelta(deltaYaw: number, deltaPitch: number) {
    camYaw -= deltaYaw;
    camPitch = THREE.MathUtils.clamp(camPitch + deltaPitch, -0.18, 0.72);
  }

  function teleportTo(position: [number, number, number], yaw: number) {
    group.position.set(position[0], groundHeightAt(position[0], position[2]), position[2]);
    camYaw = yaw;
    facingYaw = yaw + Math.PI;
    bodyMeshGroup.rotation.y = facingYaw;
  }

  function isBlocked(nx: number, nz: number, colliders: ColliderBox[], doorOpen: boolean): boolean {
    // Keep within neighborhood playable bounds
    if (nx < -24 || nx > 24 || nz < -11.4 || nz > 18.8) return true;
    const radius = 0.28;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.isDoor && doorOpen) continue;
      if (
        nx + radius > c.minX &&
        nx - radius < c.maxX &&
        nz + radius > c.minZ &&
        nz - radius < c.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  function update(
    delta: number,
    colliders: ColliderBox[],
    cameraOccluders: THREE.Object3D[],
    cameraZones: CameraBoundsZone[],
    doorOpen: boolean,
    camera: THREE.PerspectiveCamera
  ) {
    const dt = Math.min(delta, 0.06);

    // Camera-relative planar movement basis
    _forward.set(-Math.sin(camYaw), 0, -Math.cos(camYaw)).normalize();
    _right.set(Math.cos(camYaw), 0, -Math.sin(camYaw)).normalize();

    _moveVec.set(0, 0, 0);
    _moveVec.addScaledVector(_forward, -moveInputZ);
    _moveVec.addScaledVector(_right, moveInputX);

    const moveSpeed = 3.25;
    let isMoving = false;
    if (_moveVec.lengthSq() > 0.001) {
      _moveVec.normalize();
      isMoving = true;

      const stepX = _moveVec.x * moveSpeed * dt;
      const stepZ = _moveVec.z * moveSpeed * dt;

      // Axis-separated sliding collision
      if (!isBlocked(group.position.x + stepX, group.position.z, colliders, doorOpen)) {
        group.position.x += stepX;
      }
      if (!isBlocked(group.position.x, group.position.z + stepZ, colliders, doorOpen)) {
        group.position.z += stepZ;
      }

      // Smoothly rotate character toward movement direction
      const targetFacing = Math.atan2(_moveVec.x, _moveVec.z);
      let diff = targetFacing - facingYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      facingYaw += diff * Math.min(1, dt * 12);
      bodyMeshGroup.rotation.y = facingYaw;
    }

    // Ground height damping
    const targetY = groundHeightAt(group.position.x, group.position.z);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 16, dt);

    // Articulated walking swing
    if (isMoving) {
      walkCycle += dt * 9.5;
      const swing = Math.sin(walkCycle) * 0.48;
      leftLeg.rotation.x = swing;
      rightLeg.rotation.x = -swing;
      leftArm.rotation.x = -swing * 0.72;
      rightArm.rotation.x = swing * 0.72;
      bodyMeshGroup.position.y = Math.abs(Math.cos(walkCycle)) * 0.025;
    } else {
      leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, 0, 10, dt);
      rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, 0, 10, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, 0, 10, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, 0, 10, dt);
      bodyMeshGroup.position.y = THREE.MathUtils.damp(bodyMeshGroup.position.y, 0, 10, dt);
    }

    // Determine Zone Camera Distance (Outdoor/Lobby ~2.5m, Styling/Shampoo aisles ~1.7m)
    let targetDist = 2.55;
    let currentZoneId = 'outdoor';
    let insideCeilingY: number | null = null;

    for (let i = 0; i < cameraZones.length; i++) {
      const z = cameraZones[i];
      if (
        group.position.x >= z.minX &&
        group.position.x <= z.maxX &&
        group.position.z >= z.minZ &&
        group.position.z <= z.maxZ
      ) {
        targetDist = z.targetDistance;
        currentZoneId = z.id;
        insideCeilingY = z.ceilingY;
        break;
      }
    }

    currentCamDist = THREE.MathUtils.damp(currentCamDist, targetDist, 5.5, dt);

    // Compute desired third-person camera position orbiting shoulder/head
    _lookTarget.set(group.position.x, group.position.y + 1.42, group.position.z);

    const cosPitch = Math.cos(camPitch);
    _desiredCamPos.set(
      _lookTarget.x + Math.sin(camYaw) * cosPitch * currentCamDist,
      _lookTarget.y + Math.sin(camPitch) * currentCamDist + 0.16,
      _lookTarget.z + Math.cos(camYaw) * cosPitch * currentCamDist
    );

    // Clamp below interior ceiling when inside building so camera never pierces roof
    if (insideCeilingY !== null) {
      _desiredCamPos.y = Math.min(_desiredCamPos.y, insideCeilingY - 0.25);
    }
    _desiredCamPos.y = Math.max(_desiredCamPos.y, group.position.y + 0.35);

    // Raycast from head to camera to prevent wall / partition clipping when turning
    _rayDir.subVectors(_desiredCamPos, _lookTarget);
    const desiredLen = _rayDir.length();
    if (desiredLen > 0.05 && cameraOccluders.length > 0) {
      _rayDir.divideScalar(desiredLen);
      _raycaster.set(_lookTarget, _rayDir);
      _raycaster.near = 0.05;
      _raycaster.far = desiredLen;
      const hits = _raycaster.intersectObjects(cameraOccluders, false);
      if (hits.length > 0) {
        const safeDist = Math.max(0.45, hits[0].distance - 0.18);
        _desiredCamPos.copy(_lookTarget).addScaledVector(_rayDir, safeDist);
      }
    }

    camera.position.lerp(_desiredCamPos, 1 - Math.exp(-14 * dt));
    camera.lookAt(_lookTarget);

    return {
      cameraDistance: currentCamDist,
      zoneId: currentZoneId,
    };
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(group);
  }

  return {
    group,
    setMoveInput,
    addLookDelta,
    teleportTo,
    update,
    dispose,
  };
}
