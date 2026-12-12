import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import {
  createCareProductLabelTexture,
  createDarkSlateTileTextures,
  createFrostedGlassTexture,
  createSteamerDisplayTexture,
  createStitchedLeatherTextures,
  createWalnutGrainTextures,
  createWovenBlanketTextures,
} from './textures';
import { ColliderBox, InteractiveTarget } from './types';

export interface ShampooLoungeResult {
  shampooPositions: THREE.Vector3[];
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildShampooLounge(
  rig: EnvironmentRig,
  colliders: ColliderBox[],
  cameraOccluders: THREE.Object3D[],
  interactives: InteractiveTarget[],
  sharedBrassMat: THREE.MeshStandardMaterial
): ShampooLoungeResult {
  const { scene, renderer } = rig;
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const trackPBR = (set: { map: THREE.Texture; roughnessMap: THREE.Texture; bumpMap: THREE.Texture }) => {
    disposables.push(set.map, set.roughnessMap, set.bumpMap);
    return set;
  };

  const root = new THREE.Group();
  scene.add(root);

  const floorY = 0.12;
  const ceilingY = 3.85;

  const addShadow = (mesh: THREE.Mesh, cast = true, receive = true) => {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    return mesh;
  };

  // --- Shared Block 4 PBR Materials ---
  const slateFloorTex = trackPBR(createDarkSlateTileTextures(anisotropy, 4, 4));
  const slateCounterTex = trackPBR(createDarkSlateTileTextures(anisotropy, 3, 1));
  const walnutTex = trackPBR(createWalnutGrainTextures(anisotropy, 1, 1));
  const frostedTex = track(createFrostedGlassTexture(anisotropy));
  const blanketTex = trackPBR(createWovenBlanketTextures(anisotropy));
  const espressoLeatherTex = trackPBR(createStitchedLeatherTextures([76, 48, 35], anisotropy));
  const charcoalLeatherTex = trackPBR(createStitchedLeatherTextures([48, 50, 55], anisotropy));

  const slateFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: slateFloorTex.map,
      roughnessMap: slateFloorTex.roughnessMap,
      bumpMap: slateFloorTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.86,
      metalness: 0.03,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const slateCounterMat = track(
    new THREE.MeshStandardMaterial({
      map: slateCounterTex.map,
      roughnessMap: slateCounterTex.roughnessMap,
      bumpMap: slateCounterTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.58,
      metalness: 0.05,
    })
  );

  const walnutMat = track(
    new THREE.MeshStandardMaterial({
      map: walnutTex.map,
      roughnessMap: walnutTex.roughnessMap,
      bumpMap: walnutTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.52,
      metalness: 0.03,
    })
  );

  const frostedGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      map: frostedTex,
      color: '#dce2e4',
      roughness: 0.62,
      metalness: 0.02,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const espressoLeatherMat = track(
    new THREE.MeshStandardMaterial({
      map: espressoLeatherTex.map,
      roughnessMap: espressoLeatherTex.roughnessMap,
      bumpMap: espressoLeatherTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.54,
      metalness: 0.05,
    })
  );

  const charcoalLeatherMat = track(
    new THREE.MeshStandardMaterial({
      map: charcoalLeatherTex.map,
      roughnessMap: charcoalLeatherTex.roughnessMap,
      bumpMap: charcoalLeatherTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.56,
      metalness: 0.06,
    })
  );

  const blanketMat = track(
    new THREE.MeshStandardMaterial({
      map: blanketTex.map,
      roughnessMap: blanketTex.roughnessMap,
      bumpMap: blanketTex.bumpMap,
      bumpScale: 0.016,
      roughness: 0.90,
      metalness: 0.0,
    })
  );

  const matteBlackMat = track(new THREE.MeshStandardMaterial({ color: '#222427', roughness: 0.44, metalness: 0.72 }));
  const stainlessMat = track(new THREE.MeshStandardMaterial({ color: '#d3d9df', roughness: 0.20, metalness: 0.94 }));
  const ceramicBowlMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#e4ded4',
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.88,
      clearcoatRoughness: 0.10,
      side: THREE.DoubleSide,
    })
  );
  const siliconeMat = track(new THREE.MeshStandardMaterial({ color: '#282a2e', roughness: 0.74, metalness: 0.02 }));
  const towelMat = track(new THREE.MeshStandardMaterial({ color: '#e6e0d5', roughness: 0.92 }));
  const steamerShellMat = track(new THREE.MeshStandardMaterial({ color: '#dedad2', roughness: 0.34, metalness: 0.08 }));
  const clearTankMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#d8ecef',
      roughness: 0.12,
      metalness: 0.02,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  const tankWaterMat = track(
    new THREE.MeshStandardMaterial({
      color: '#8bc3c9',
      roughness: 0.18,
      transparent: true,
      opacity: 0.52,
    })
  );

  // =========================================================================
  // 1. DARK GRAY ANTI-SLIP STONE TILE FLOOR & WALNUT THRESHOLD (X: 3.55..8.45, Z: -8.15..-2.95)
  // =========================================================================
  const slateFloor = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(4.90, 0.016, 5.20)), slateFloorMat),
    false,
    true
  );
  slateFloor.position.set(6.0, floorY + 0.008, -5.55);
  root.add(slateFloor);

  // Threshold trim strips along front & west edges
  const frontTrim = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(4.92, 0.018, 0.07)), walnutMat),
    false,
    true
  );
  frontTrim.position.set(6.0, floorY + 0.009, -2.95);
  root.add(frontTrim);

  const westTrim = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.018, 5.20)), walnutMat),
    false,
    true
  );
  westTrim.position.set(3.55, floorY + 0.009, -5.55);
  root.add(westTrim);

  // =========================================================================
  // 2. VERTICAL WALNUT SLATS & FROSTED GLASS PRIVACY PARTITION
  // =========================================================================
  const buildPartitionScreen = (
    length: number,
    height: number,
    slatCount: number,
    panels: number
  ): THREE.Group => {
    const grp = new THREE.Group();

    // Bottom & top walnut rails
    const railGeo = track(new THREE.BoxGeometry(length, 0.08, 0.10));
    const botRail = addShadow(new THREE.Mesh(railGeo, walnutMat), true, true);
    botRail.position.y = 0.04;
    grp.add(botRail);

    const topRail = addShadow(new THREE.Mesh(railGeo, walnutMat), true, true);
    topRail.position.y = height - 0.04;
    grp.add(topRail);

    // End posts
    const postGeo = track(new THREE.BoxGeometry(0.08, height, 0.11));
    const postL = addShadow(new THREE.Mesh(postGeo, walnutMat), true, true);
    postL.position.set(-length / 2 + 0.04, height / 2, 0);
    grp.add(postL);
    const postR = addShadow(new THREE.Mesh(postGeo, walnutMat), true, true);
    postR.position.set(length / 2 - 0.04, height / 2, 0);
    grp.add(postR);

    // Translucent frosted glass panels
    const panelWidth = (length - 0.18) / panels;
    const glassGeo = track(new THREE.BoxGeometry(panelWidth - 0.04, height - 0.18, 0.018));
    for (let p = 0; p < panels; p++) {
      const glass = new THREE.Mesh(glassGeo, frostedGlassMat);
      glass.position.set(-length / 2 + 0.09 + panelWidth * (p + 0.5), height / 2, 0);
      glass.renderOrder = 2;
      grp.add(glass);
    }

    // Vertical walnut wood slats flanking & across the frosted screen
    const slatGeo = track(new THREE.BoxGeometry(0.036, height - 0.08, 0.068));
    for (let s = 0; s < slatCount; s++) {
      const t = (s + 0.5) / slatCount;
      const sx = -length / 2 + 0.10 + t * (length - 0.20);
      const slat = addShadow(new THREE.Mesh(slatGeo, walnutMat), true, true);
      slat.position.set(sx, height / 2, 0);
      grp.add(slat);
    }

    return grp;
  };

  // West screen separating central corridor / color bar from Shampoo Lounge (X = 3.55, Z = -6.95 .. -3.05)
  const westPartition = buildPartitionScreen(3.90, 2.42, 16, 3);
  westPartition.position.set(3.55, floorY, -5.00);
  westPartition.rotation.y = Math.PI / 2;
  root.add(westPartition);
  cameraOccluders.push(westPartition);
  colliders.push({ minX: 3.40, maxX: 3.70, minZ: -7.02, maxZ: -2.98 });

  // Front partial screen behind lookbook bay (Z = -3.02, X = 3.55 .. 5.45), leaving open 3m entrance at X = 5.45..8.45
  const frontBaffle = buildPartitionScreen(1.90, 2.42, 8, 2);
  frontBaffle.position.set(4.50, floorY, -3.02);
  root.add(frontBaffle);
  cameraOccluders.push(frontBaffle);
  colliders.push({ minX: 3.45, maxX: 5.52, minZ: -3.14, maxZ: -2.90 });

  // =========================================================================
  // 3. LOW-GLARE WARM YELLOW INDIRECT CEILING COVE LIGHTING
  // =========================================================================
  const coveGroup = new THREE.Group();
  coveGroup.position.set(5.95, ceilingY - 0.11, -5.50);

  const canopy = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(3.85, 0.07, 4.30)), walnutMat),
    false,
    false
  );
  coveGroup.add(canopy);

  const coveStripMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffdfac',
      emissive: new THREE.Color('#ffcb7d'),
      emissiveIntensity: 0.22,
      roughness: 0.40,
    })
  );
  rig.registerEmissive({
    material: coveStripMat,
    dayIntensity: 0.18,
    duskIntensity: 0.44,
    nightIntensity: 0.64,
  });

  // Recessed indirect perimeter glow strips
  const stripXGeo = track(new THREE.BoxGeometry(3.92, 0.025, 0.05));
  const stripZGeo = track(new THREE.BoxGeometry(0.05, 0.025, 4.36));
  for (const szOff of [-2.16, 2.16]) {
    const st = new THREE.Mesh(stripXGeo, coveStripMat);
    st.position.set(0, 0.035, szOff);
    coveGroup.add(st);
  }
  for (const sxOff of [-1.94, 1.94]) {
    const st = new THREE.Mesh(stripZGeo, coveStripMat);
    st.position.set(sxOff, 0.035, 0);
    coveGroup.add(st);
  }
  root.add(coveGroup);

  // Soft warm low-glare point lights over the shampoo beds (never overexposing basins/towels)
  for (const lz of [-4.35, -6.65]) {
    const spaLight = new THREE.PointLight('#ffd79e', 0.42, 6.2, 1.75);
    spaLight.position.set(5.9, ceilingY - 0.42, lz);
    root.add(spaLight);
    rig.registerLight({
      light: spaLight,
      dayIntensity: 0.45,
      duskIntensity: 0.92,
      nightIntensity: 1.40,
    });
  }

  // =========================================================================
  // 4. 3 ERGONOMIC FULL-FLAT RECLINING SHAMPOO BEDS & CERAMIC BASINS
  // =========================================================================
  const shampooPositions: THREE.Vector3[] = [];
  const bedZList = [-3.95, -5.55, -7.15];

  // Curved glazed ceramic shampoo bowl LatheGeometry (outer profile)
  const bowlProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.24, 0.07),
    new THREE.Vector2(0.30, 0.18),
    new THREE.Vector2(0.31, 0.25),
    new THREE.Vector2(0.285, 0.26),
    new THREE.Vector2(0.26, 0.18),
    new THREE.Vector2(0.18, 0.06),
    new THREE.Vector2(0.0, 0.035),
  ];
  const bowlGeo = track(new THREE.LatheGeometry(bowlProfile, 28));

  // Braided flexible hose curve for shower wand
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.03, -0.10, -0.05),
    new THREE.Vector3(0.01, -0.14, -0.15),
    new THREE.Vector3(-0.02, -0.02, -0.24),
  ]);
  const hoseGeo = track(new THREE.TubeGeometry(hoseCurve, 16, 0.011, 8, false));

  bedZList.forEach((bz, idx) => {
    const leatherMat = idx % 2 === 0 ? espressoLeatherMat : charcoalLeatherMat;

    // Interactive walking checkpoints on both the aisle side and technician side
    shampooPositions.push(new THREE.Vector3(4.55, floorY, bz));
    shampooPositions.push(new THREE.Vector3(7.15, floorY, bz));

    const bedUnit = new THREE.Group();
    bedUnit.position.set(5.80, floorY, bz);

    // Base plinth & chrome support rails
    const plinth = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(1.18, 0.24, 0.56)), matteBlackMat),
      true,
      true
    );
    plinth.position.set(-0.06, 0.12, 0);
    bedUnit.add(plinth);

    const railGeo = track(new THREE.CylinderGeometry(0.016, 0.016, 1.32, 12));
    for (const rz of [-0.30, 0.30]) {
      const rail = addShadow(new THREE.Mesh(railGeo, stainlessMat), true, true);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(-0.08, 0.34, rz);
      bedUnit.add(rail);
    }

    // Main seat cushion + gently reclined backrest (full-flat spa posture)
    const seatCushion = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 0.14, 0.64)), leatherMat),
      true,
      true
    );
    seatCushion.position.set(-0.22, 0.44, 0);
    bedUnit.add(seatCushion);

    const backrest = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.14, 0.64)), leatherMat),
      true,
      true
    );
    backrest.position.set(0.38, 0.51, 0);
    backrest.rotation.z = 0.19; // comfortable reclining pitch toward ceramic basin
    bedUnit.add(backrest);

    // Adjustable calf / leg rest cushion
    const legrest = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.12, 0.60)), leatherMat),
      true,
      true
    );
    legrest.position.set(-0.70, 0.38, 0);
    legrest.rotation.z = 0.22;
    bedUnit.add(legrest);

    // Dual padded leather armrests
    const armGeo = track(new THREE.BoxGeometry(0.56, 0.07, 0.08));
    for (const az of [-0.33, 0.33]) {
      const arm = addShadow(new THREE.Mesh(armGeo, leatherMat), true, true);
      arm.position.set(0.06, 0.54, az);
      bedUnit.add(arm);
    }

    // Cozy woven waffle throw blanket draped across seat & legrest
    const blanket = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.032, 0.66)), blanketMat),
      true,
      true
    );
    blanket.position.set(-0.46, 0.505, 0);
    blanket.rotation.z = 0.12;
    bedUnit.add(blanket);

    const blanketFold = addShadow(
      new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 0.66, 12)), blanketMat),
      true,
      true
    );
    blanketFold.rotation.x = Math.PI / 2;
    blanketFold.position.set(-0.14, 0.525, 0);
    bedUnit.add(blanketFold);

    // --- Glazed Ceramic Shampoo Basin & Pedestal (at X_local = +0.88 -> world X = 6.68) ---
    const basinPedestal = addShadow(
      new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 0.56, 20)), matteBlackMat),
      true,
      true
    );
    basinPedestal.position.set(0.92, 0.28, 0);
    bedUnit.add(basinPedestal);

    const ceramicBowl = addShadow(new THREE.Mesh(bowlGeo, ceramicBowlMat), true, true);
    ceramicBowl.position.set(0.86, 0.54, 0);
    ceramicBowl.scale.set(1.06, 1.0, 0.96);
    bedUnit.add(ceramicBowl);

    // Inner stainless drain disc
    const drainDisc = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 16)), stainlessMat);
    drainDisc.position.set(0.86, 0.585, 0);
    bedUnit.add(drainDisc);

    // Ergonomic Silicone Neck Cushion resting on the front lip facing the backrest
    const neckCushion = addShadow(
      new THREE.Mesh(track(new THREE.TorusGeometry(0.082, 0.028, 12, 20, Math.PI)), siliconeMat),
      true,
      true
    );
    neckCushion.position.set(0.57, 0.785, 0);
    neckCushion.rotation.y = Math.PI / 2;
    neckCushion.rotation.x = Math.PI * 0.55;
    bedUnit.add(neckCushion);

    // Stainless Steel Hot/Cold Mixing Valve & Retractable Showerhead
    const valveBody = addShadow(
      new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.028, 0.09, 14)), stainlessMat),
      true,
      true
    );
    valveBody.position.set(1.04, 0.80, 0.16);
    bedUnit.add(valveBody);

    const mixerLever = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.012, 0.016)), stainlessMat);
    mixerLever.position.set(1.02, 0.85, 0.16);
    bedUnit.add(mixerLever);

    // Retractable braided hose & handheld showerhead dock
    const hose = new THREE.Mesh(hoseGeo, stainlessMat);
    hose.position.set(1.04, 0.77, 0.12);
    bedUnit.add(hose);

    const showerDock = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.022, 0.018, 0.06, 12)),
      matteBlackMat
    );
    showerDock.position.set(1.02, 0.78, -0.14);
    bedUnit.add(showerDock);

    const showerHead = addShadow(
      new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.016, 0.09, 14)), stainlessMat),
      true,
      false
    );
    showerHead.position.set(1.01, 0.81, -0.14);
    showerHead.rotation.z = 0.25;
    bedUnit.add(showerHead);

    // Raycast hit proxy covering the reclining bed & ceramic basin
    const bedHitProxy = new THREE.Mesh(
      track(new THREE.BoxGeometry(1.98, 1.05, 0.76)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    bedHitProxy.position.set(0.10, 0.52, 0);
    bedHitProxy.layers.enable(1);
    bedUnit.add(bedHitProxy);
    interactives.push({
      id: 'shampoo-booth',
      label: '全躺式洗髮床與陶瓷洗髮槽',
      object: bedHitProxy,
    });

    root.add(bedUnit);

    // Collider leaving generous walking lanes on both west (X < 4.90) & east (X > 6.94)
    colliders.push({ minX: 4.88, maxX: 6.94, minZ: bz - 0.42, maxZ: bz + 0.42 });
  });

  // =========================================================================
  // 5. MOBILE NANO-MIST HAIR CARE STEAMER & SCALP ANALYZER
  // =========================================================================
  const steamerGroup = new THREE.Group();
  steamerGroup.position.set(6.38, floorY, -4.74);
  steamerGroup.rotation.y = -0.35;

  // 5-arm caster rolling stand
  const standHub = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, 0.09, 14)), matteBlackMat), true, true);
  standHub.position.y = 0.08;
  steamerGroup.add(standHub);

  const casterLegGeo = track(new THREE.BoxGeometry(0.24, 0.025, 0.035));
  const casterWheelGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10));
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(casterLegGeo, stainlessMat);
    leg.position.set(Math.cos(angle) * 0.12, 0.06, Math.sin(angle) * 0.12);
    leg.rotation.y = -angle;
    steamerGroup.add(leg);

    const wheel = new THREE.Mesh(casterWheelGeo, matteBlackMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(Math.cos(angle) * 0.22, 0.024, Math.sin(angle) * 0.22);
    steamerGroup.add(wheel);
  }

  // Upright matte-white & brushed steel steamer body
  const lowerPole = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.034, 0.04, 0.64, 16)), stainlessMat), true, true);
  lowerPole.position.y = 0.42;
  steamerGroup.add(lowerPole);

  const mainPod = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.12, 0.42, 20)), steamerShellMat), true, true);
  mainPod.position.y = 0.88;
  steamerGroup.add(mainPod);

  // Transparent distilled water tank + inner aqua water cylinder
  const tankOuter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.22, 18)), clearTankMat);
  tankOuter.position.set(-0.08, 0.90, 0.06);
  tankOuter.renderOrder = 2;
  steamerGroup.add(tankOuter);

  const tankWater = new THREE.Mesh(track(new THREE.CylinderGeometry(0.062, 0.062, 0.15, 16)), tankWaterMat);
  tankWater.position.set(-0.08, 0.87, 0.06);
  steamerGroup.add(tankWater);

  // Digital Control Panel with custom 512x256 display canvas
  const displayTex = track(createSteamerDisplayTexture(anisotropy));
  const displayMat = track(
    new THREE.MeshStandardMaterial({
      map: displayTex,
      emissiveMap: displayTex,
      emissive: new THREE.Color('#c8efec'),
      emissiveIntensity: 0.36,
      roughness: 0.24,
    })
  );
  rig.registerEmissive({
    material: displayMat,
    dayIntensity: 0.30,
    duskIntensity: 0.46,
    nightIntensity: 0.62,
  });

  const panelHousing = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.20, 0.11, 0.04)), matteBlackMat), true, true);
  panelHousing.position.set(-0.06, 1.15, 0.04);
  panelHousing.rotation.x = -0.45;
  steamerGroup.add(panelHousing);

  const panelScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.175, 0.088)), displayMat);
  panelScreen.position.set(-0.06, 1.16, 0.061);
  panelScreen.rotation.x = -0.45;
  steamerGroup.add(panelScreen);

  // Articulated swing arm & mist diffuser bell hood
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.02, 1.08, 0),
    new THREE.Vector3(0.04, 1.44, 0.06),
    new THREE.Vector3(0.14, 1.56, 0.32),
  ]);
  const armTube = addShadow(new THREE.Mesh(track(new THREE.TubeGeometry(armCurve, 18, 0.02, 10, false)), stainlessMat), true, true);
  steamerGroup.add(armTube);

  const hoodProfile = [
    new THREE.Vector2(0.03, 0.16),
    new THREE.Vector2(0.10, 0.12),
    new THREE.Vector2(0.16, 0.03),
    new THREE.Vector2(0.165, 0.0),
  ];
  const hood = addShadow(new THREE.Mesh(track(new THREE.LatheGeometry(hoodProfile, 24)), steamerShellMat), true, true);
  hood.position.set(0.16, 1.42, 0.38);
  hood.rotation.x = 0.38;
  steamerGroup.add(hood);

  const mistGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: '#cce7e8',
      emissive: new THREE.Color('#8ecbc9'),
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    })
  );
  const mistRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.11, 0.01, 10, 24)), mistGlowMat);
  mistRing.position.set(0.16, 1.43, 0.39);
  mistRing.rotation.x = Math.PI / 2 + 0.38;
  steamerGroup.add(mistRing);

  const steamerHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.55, 1.65, 0.65)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  steamerHit.position.set(0.04, 0.84, 0.15);
  steamerHit.layers.enable(1);
  steamerGroup.add(steamerHit);
  interactives.push({
    id: 'shampoo-booth',
    label: '奈米微霧蒸氣護髮與頭皮檢測儀',
    object: steamerHit,
  });

  root.add(steamerGroup);
  colliders.push({ minX: 6.14, maxX: 6.64, minZ: -5.00, maxZ: -4.48 });

  // =========================================================================
  // 6. REAR CARE COUNTER, SHELVES, PRODUCT BOTTLES, TOWEL WARMER & NPC
  // =========================================================================
  const counterGroup = new THREE.Group();
  counterGroup.position.set(8.10, floorY, -5.55);

  const cabinetBody = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.84, 4.10)), walnutMat),
    true,
    true
  );
  cabinetBody.position.set(0.02, 0.42, 0);
  counterGroup.add(cabinetBody);

  const stoneTop = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.05, 4.16)), slateCounterMat),
    true,
    true
  );
  stoneTop.position.set(0, 0.865, 0);
  counterGroup.add(stoneTop);

  // Wall-mounted floating walnut care shelves along East wall
  const shelfGeo = track(new THREE.BoxGeometry(0.28, 0.04, 3.60));
  for (const sy of [1.46, 1.92]) {
    const shelf = addShadow(new THREE.Mesh(shelfGeo, walnutMat), true, true);
    shelf.position.set(0.16, sy, 0);
    counterGroup.add(shelf);
  }

  // Soft warm under-shelf accent LED strip
  const underShelfGlow = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.025, 0.015, 3.40)),
    coveStripMat
  );
  underShelfGlow.position.set(0.26, 1.435, 0);
  counterGroup.add(underShelfGlow);

  // --- Salon Product Bottles (Shampoo / Treatment / Scalp Oil) ---
  const bottleBodyProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.038, 0.145),
    new THREE.Vector2(0.016, 0.175),
    new THREE.Vector2(0.016, 0.19),
    new THREE.Vector2(0.0, 0.19),
  ];
  const bottleBodyGeo = track(new THREE.LatheGeometry(bottleBodyProfile, 16));
  const labelSleeveGeo = track(new THREE.CylinderGeometry(0.039, 0.039, 0.095, 18, 1, true));

  const shampooLabelTex = track(createCareProductLabelTexture('shampoo', anisotropy));
  const treatmentLabelTex = track(createCareProductLabelTexture('treatment', anisotropy));
  const oilLabelTex = track(createCareProductLabelTexture('oil', anisotropy));

  const amberBottleMat = track(new THREE.MeshPhysicalMaterial({ color: '#613c1d', roughness: 0.18, clearcoat: 0.85 }));
  const sageBottleMat = track(new THREE.MeshStandardMaterial({ color: '#5c6b5f', roughness: 0.42, metalness: 0.04 }));
  const shampooLabelMat = track(new THREE.MeshStandardMaterial({ map: shampooLabelTex, roughness: 0.55 }));
  const treatmentLabelMat = track(new THREE.MeshStandardMaterial({ map: treatmentLabelTex, roughness: 0.55 }));
  const oilLabelMat = track(new THREE.MeshStandardMaterial({ map: oilLabelTex, roughness: 0.55 }));

  const addPumpBottle = (
    bx: number,
    by: number,
    bz: number,
    bodyMat: THREE.Material,
    labelMat: THREE.Material,
    scale = 1.0
  ) => {
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, by, bz);
    bGrp.scale.setScalar(scale);

    const body = addShadow(new THREE.Mesh(bottleBodyGeo, bodyMat), true, true);
    bGrp.add(body);

    const label = new THREE.Mesh(labelSleeveGeo, labelMat);
    label.position.y = 0.075;
    label.rotation.y = -Math.PI / 2;
    bGrp.add(label);

    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.012, 0.035, 10)), stainlessMat);
    neck.position.y = 0.205;
    bGrp.add(neck);

    const nozzle = new THREE.Mesh(track(new THREE.BoxGeometry(0.036, 0.012, 0.012)), stainlessMat);
    nozzle.position.set(-0.015, 0.222, 0);
    bGrp.add(nozzle);

    counterGroup.add(bGrp);
  };

  // Countertop active bottles & wooden oil tray
  for (let i = 0; i < 3; i++) {
    addPumpBottle(-0.08, 0.89, -1.55 + i * 0.14, amberBottleMat, shampooLabelMat, 1.0);
    addPumpBottle(-0.08, 0.89, -1.00 + i * 0.14, sageBottleMat, treatmentLabelMat, 0.96);
  }

  const oilTray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.02, 0.44)), walnutMat), true, true);
  oilTray.position.set(-0.08, 0.90, 0.15);
  counterGroup.add(oilTray);
  for (let i = 0; i < 3; i++) {
    addPumpBottle(-0.08, 0.91, 0.0 + i * 0.13, amberBottleMat, oilLabelMat, 0.72);
  }

  // Upper shelf display rows
  for (let i = 0; i < 6; i++) {
    addPumpBottle(0.14, 1.48, -1.35 + i * 0.24, amberBottleMat, shampooLabelMat, 0.95);
    addPumpBottle(0.14, 1.94, -1.35 + i * 0.24, sageBottleMat, treatmentLabelMat, 0.92);
  }

  // --- Hot Towel Warmer Steamer Box (タオルウォーマー) with visible rolled white towels ---
  const warmerGroup = new THREE.Group();
  warmerGroup.position.set(-0.06, 0.89, 1.15);

  const warmerShell = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.34, 0.44)), steamerShellMat),
    true,
    true
  );
  warmerShell.position.y = 0.17;
  warmerGroup.add(warmerShell);

  // Dark recessed interior cavity visible through front viewing door
  const warmerCavity = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.10, 0.24, 0.34)),
    matteBlackMat
  );
  warmerCavity.position.set(-0.14, 0.17, 0);
  warmerGroup.add(warmerCavity);

  // 6 neatly rolled white steamed towels inside the cabinet
  const rolledTowelGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 14));
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const towelRoll = new THREE.Mesh(rolledTowelGeo, towelMat);
      towelRoll.rotation.z = Math.PI / 2;
      towelRoll.position.set(-0.11, 0.11 + row * 0.09, -0.095 + col * 0.095);
      warmerGroup.add(towelRoll);
    }
  }

  // Front tinted viewing door glass
  const warmerDoorGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.25, 0.36)), clearTankMat);
  warmerDoorGlass.position.set(-0.185, 0.17, 0);
  warmerDoorGlass.renderOrder = 2;
  warmerGroup.add(warmerDoorGlass);

  // Subtle warm pilot indicator on warmer
  const pilotGlow = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.015, 0.02, 0.05)),
    coveStripMat
  );
  pilotGlow.position.set(-0.184, 0.315, 0.14);
  warmerGroup.add(pilotGlow);

  counterGroup.add(warmerGroup);

  // Clean folded towel basket beside warmer
  const basket = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.30, 0.11, 0.36)), walnutMat), true, true);
  basket.position.set(-0.06, 0.945, 0.64);
  counterGroup.add(basket);
  for (let stack = 0; stack < 3; stack++) {
    const folded = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.038, 0.28)), towelMat), true, true);
    folded.position.set(-0.06, 0.995 + stack * 0.04, 0.64);
    counterGroup.add(folded);
  }

  root.add(counterGroup);
  colliders.push({ minX: 7.78, maxX: 8.44, minZ: -7.64, maxZ: -3.48 });

  // --- Assistant / Scalp Care Specialist NPC standing between Bed 2 & Rear Counter ---
  const assistantGroup = new THREE.Group();
  assistantGroup.position.set(7.24, floorY, -5.55);
  assistantGroup.rotation.y = -Math.PI / 2;

  const skinMat = track(new THREE.MeshStandardMaterial({ color: '#ebd0bc', roughness: 0.66 }));
  const tunicMat = track(new THREE.MeshStandardMaterial({ color: '#33383e', roughness: 0.76 }));
  const spaApronMat = track(new THREE.MeshStandardMaterial({ color: '#272a2e', roughness: 0.84 }));
  const npcHairMat = track(new THREE.MeshStandardMaterial({ color: '#281d18', roughness: 0.56 }));

  const legGeo = track(new THREE.CapsuleGeometry(0.055, 0.50, 6, 10));
  const legL = addShadow(new THREE.Mesh(legGeo, matteBlackMat), true, true);
  legL.position.set(-0.085, 0.36, 0);
  assistantGroup.add(legL);
  const legR = addShadow(new THREE.Mesh(legGeo, matteBlackMat), true, true);
  legR.position.set(0.085, 0.36, 0);
  assistantGroup.add(legR);

  const tunic = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.145, 0.50, 16)), tunicMat), true, true);
  tunic.position.y = 1.00;
  assistantGroup.add(tunic);

  const spaApron = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.175, 0.68, 16)), spaApronMat), true, true);
  spaApron.position.set(0, 0.78, 0.015);
  assistantGroup.add(spaApron);

  const badge = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.022, 0.01)), sharedBrassMat);
  badge.position.set(0.075, 1.13, 0.145);
  assistantGroup.add(badge);

  const armGeo = track(new THREE.CapsuleGeometry(0.042, 0.36, 6, 10));
  const armL = addShadow(new THREE.Mesh(armGeo, tunicMat), true, true);
  armL.position.set(-0.19, 1.00, 0.08);
  armL.rotation.set(-0.46, 0, 0.10);
  assistantGroup.add(armL);
  const armR = addShadow(new THREE.Mesh(armGeo, tunicMat), true, true);
  armR.position.set(0.19, 1.00, 0.08);
  armR.rotation.set(-0.46, 0, -0.10);
  assistantGroup.add(armR);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.42;
  const head = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.114, 18, 16)), skinMat), true, true);
  headGroup.add(head);
  const hair = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.122, 18, 14)), npcHairMat), true, true);
  hair.position.set(0, 0.022, -0.018);
  headGroup.add(hair);
  const hairBun = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 12, 10)), npcHairMat), true, true);
  hairBun.position.set(0, 0.02, -0.135);
  headGroup.add(hairBun);
  assistantGroup.add(headGroup);

  root.add(assistantGroup);
  colliders.push({ minX: 7.00, maxX: 7.48, minZ: -5.80, maxZ: -5.30 });

  function update(elapsed: number) {
    headGroup.rotation.y = Math.sin(elapsed * 0.55) * 0.12;
    headGroup.rotation.x = Math.sin(elapsed * 1.05) * 0.04;
    assistantGroup.position.y = floorY + Math.sin(elapsed * 1.75) * 0.004;

    // Gentle mist halo breathing inside steamer hood
    mistGlowMat.opacity = 0.42 + Math.sin(elapsed * 2.1) * 0.14;
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    shampooPositions,
    update,
    dispose,
  };
}
