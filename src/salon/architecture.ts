import * as THREE from 'three';
import {
  CameraBoundsZone,
  ColliderBox,
  InteractiveTarget,
  TeleportZone,
} from './types';
import {
  createAsphaltTextures,
  createBrickPlasterTextures,
  createCrosswalkStripeTextures,
  createIconLightboxTexture,
  createInteriorOakTextures,
  createMainSignTexture,
  createOpenSignTexture,
  createSidewalkStoneTextures,
  createWoodSlatTextures,
} from './textures';
import { EnvironmentRig } from './environment';
import { buildReceptionAndLookbook } from './receptionLounge';
import { buildStylingStations } from './stylingStations';
import { buildShampooLounge } from './shampooLounge';
import { buildColorMixingBar } from './colorMixingBar';
import { buildRetailDisplay } from './retailDisplay';
import { buildVipAndPrepRoom } from './vipAndPrepRoom';
import { buildRestroomLaundry } from './restroomLaundry';
import { buildTourHotspotsAndContactShadows } from './tourHotspots';

export interface ArchitectureBuildResult {
  colliders: ColliderBox[];
  cameraOccluders: THREE.Object3D[];
  cameraZones: CameraBoundsZone[];
  interactives: InteractiveTarget[];
  doorPivot: THREE.Group;
  doorCollider: ColliderBox;
  teleportZones: TeleportZone[];
  receptionWorldPos: THREE.Vector3;
  lookbookWorldPos: THREE.Vector3;
  waitingWorldPos: THREE.Vector3;
  stylingPositions: THREE.Vector3[];
  shampooPositions: THREE.Vector3[];
  colorPositions: THREE.Vector3[];
  retailPositions: THREE.Vector3[];
  vipPositions: THREE.Vector3[];
  prepPositions: THREE.Vector3[];
  laundryPositions: THREE.Vector3[];
  update: (delta: number, doorOpen: boolean, elapsed: number) => void;
  dispose: () => void;
}

export function buildSalonArchitecture(rig: EnvironmentRig): ArchitectureBuildResult {
  const { scene, renderer } = rig;
  const anisotropy = rig.renderer.capabilities.getMaxAnisotropy();

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };
  const trackPBR = (set: { map: THREE.Texture; roughnessMap: THREE.Texture; bumpMap: THREE.Texture }) => {
    disposables.push(set.map, set.roughnessMap, set.bumpMap);
    return set;
  };

  // --- Shared PBR Texture Sets ---
  const woodSlatTex = trackPBR(createWoodSlatTextures(anisotropy, 3, 1));
  const brickTex = trackPBR(createBrickPlasterTextures(anisotropy, 4, 2));
  const sidewalkTex = trackPBR(createSidewalkStoneTextures(anisotropy, 18, 2.2));
  const asphaltTex = trackPBR(createAsphaltTextures(anisotropy, 18, 3));
  const crosswalkTex = trackPBR(createCrosswalkStripeTextures(anisotropy));
  const oakFloorTex = trackPBR(createInteriorOakTextures(anisotropy, 5, 4));

  const mainSignTex = track(createMainSignTexture(anisotropy));
  const iconLightboxTex = track(createIconLightboxTexture(anisotropy));
  const openSignTex = track(createOpenSignTexture(anisotropy));

  // --- Materials ---
  const brickMat = track(
    new THREE.MeshStandardMaterial({
      map: brickTex.map,
      roughnessMap: brickTex.roughnessMap,
      bumpMap: brickTex.bumpMap,
      bumpScale: 0.025,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const woodSlatMat = track(
    new THREE.MeshStandardMaterial({
      map: woodSlatTex.map,
      roughnessMap: woodSlatTex.roughnessMap,
      bumpMap: woodSlatTex.bumpMap,
      bumpScale: 0.03,
      roughness: 0.68,
      metalness: 0.03,
    })
  );

  const solidTimberMat = track(
    new THREE.MeshStandardMaterial({
      color: '#8f623e',
      roughness: 0.56,
      metalness: 0.04,
    })
  );

  const darkBronzeMat = track(
    new THREE.MeshStandardMaterial({
      color: '#2d231e',
      roughness: 0.34,
      metalness: 0.78,
    })
  );

  const brushedBrassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#c9a66b',
      roughness: 0.24,
      metalness: 0.88,
    })
  );

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#eef6f8',
      roughness: 0.06,
      metalness: 0.08,
      transparent: true,
      opacity: 0.22,
      reflectivity: 0.9,
      ior: 1.5,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    })
  );

  const interiorWallMat = track(
    new THREE.MeshStandardMaterial({
      color: '#dfd8cc',
      roughness: 0.86,
      metalness: 0.01,
    })
  );

  const ceilingMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d8d0c3',
      roughness: 0.9,
      metalness: 0.0,
    })
  );

  const oakFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: oakFloorTex.map,
      roughnessMap: oakFloorTex.roughnessMap,
      bumpMap: oakFloorTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.52,
      metalness: 0.04,
    })
  );

  const sidewalkMat = track(
    new THREE.MeshStandardMaterial({
      map: sidewalkTex.map,
      roughnessMap: sidewalkTex.roughnessMap,
      bumpMap: sidewalkTex.bumpMap,
      bumpScale: 0.02,
      roughness: 0.85,
      metalness: 0.02,
    })
  );

  const asphaltMat = track(
    new THREE.MeshStandardMaterial({
      map: asphaltTex.map,
      roughnessMap: asphaltTex.roughnessMap,
      bumpMap: asphaltTex.bumpMap,
      bumpScale: 0.028,
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const crosswalkStripeMat = track(
    new THREE.MeshStandardMaterial({
      map: crosswalkTex.map,
      roughnessMap: crosswalkTex.roughnessMap,
      bumpMap: crosswalkTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.82,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const root = new THREE.Group();
  scene.add(root);

  const colliders: ColliderBox[] = [];
  const cameraOccluders: THREE.Object3D[] = [];
  const interactives: InteractiveTarget[] = [];

  const addShadowMesh = (mesh: THREE.Mesh, cast = true, receive = true) => {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    return mesh;
  };

  // =========================================================================
  // 1. URBAN GROUND, SIDEWALKS, TWO-LANE ASPHALT ROAD & PERPENDICULAR CROSSWALK
  // =========================================================================
  const groundApron = addShadowMesh(
    new THREE.Mesh(
      track(new THREE.PlaneGeometry(140, 140)),
      track(new THREE.MeshStandardMaterial({ color: '#45484d', roughness: 0.95, metalness: 0.0 }))
    ),
    false,
    true
  );
  groundApron.rotation.x = -Math.PI / 2;
  groundApron.position.y = -0.04;
  root.add(groundApron);

  // Two-lane Asphalt Road running East-West along X axis (Z: +6.5 to +14.5)
  const roadGeo = track(new THREE.BoxGeometry(84, 0.06, 8.0));
  const roadMesh = addShadowMesh(new THREE.Mesh(roadGeo, asphaltMat), false, true);
  roadMesh.position.set(0, -0.03, 10.5); // top surface at y = 0.0
  root.add(roadMesh);

  // Center yellow/amber dashed road divider running along X (parallel to road)
  const centerDashMat = track(
    new THREE.MeshStandardMaterial({
      color: '#cfa34e',
      roughness: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const dashGeo = track(new THREE.BoxGeometry(2.1, 0.01, 0.14));
  for (let x = -36; x <= 36; x += 4.2) {
    // Skip through the crosswalk corridor (X: -3.4 to +2.4)
    if (x > -4.5 && x < 3.5) continue;
    const dash = new THREE.Mesh(dashGeo, centerDashMat);
    dash.position.set(x, 0.006, 10.5);
    dash.receiveShadow = true;
    root.add(dash);
  }

  // Perpendicular White Crosswalk (斑馬線) crossing the entire asphalt road from Z=+6.65 to Z=+14.35
  // Notice: Crosswalk path runs North-South (perpendicular to the East-West road), spanning curb-to-curb!
  const crosswalkGroup = new THREE.Group();
  const zebraCount = 8;
  const stripeLenX = 2.6; // wide pedestrian corridor
  const stripeWidthZ = 0.48;
  const stripeGeo = track(new THREE.BoxGeometry(stripeLenX, 0.012, stripeWidthZ));
  for (let i = 0; i < zebraCount; i++) {
    const zPos = 7.05 + i * 0.98; // spans from Z=7.05 to Z=13.91 across both lanes
    const stripe = new THREE.Mesh(stripeGeo, crosswalkStripeMat);
    stripe.position.set(-0.5, 0.008, zPos);
    stripe.receiveShadow = true;
    crosswalkGroup.add(stripe);
  }

  // Perpendicular white stop lines flanking the crosswalk on approach lanes
  const stopLineGeo = track(new THREE.BoxGeometry(0.28, 0.012, 3.65));
  const stopLineEast = new THREE.Mesh(stopLineGeo, crosswalkStripeMat);
  stopLineEast.position.set(-3.3, 0.008, 12.45);
  stopLineEast.receiveShadow = true;
  crosswalkGroup.add(stopLineEast);

  const stopLineWest = new THREE.Mesh(stopLineGeo, crosswalkStripeMat);
  stopLineWest.position.set(2.3, 0.008, 8.55);
  stopLineWest.receiveShadow = true;
  crosswalkGroup.add(stopLineWest);
  root.add(crosswalkGroup);

  // Front Salon Sidewalk (Z: +2.0 to +6.5, top y = 0.10)
  const frontSidewalk = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(84, 0.14, 4.6)), sidewalkMat),
    false,
    true
  );
  frontSidewalk.position.set(0, 0.03, 4.2); // top at y = 0.10
  root.add(frontSidewalk);

  // Opposite Sidewalk across the crosswalk (Z: +14.5 to +20.5, top y = 0.10)
  const farSidewalk = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(84, 0.14, 6.0)), sidewalkMat),
    false,
    true
  );
  farSidewalk.position.set(0, 0.03, 17.5);
  root.add(farSidewalk);

  // Granite Curb Stones along both sides of the road
  const curbMat = track(new THREE.MeshStandardMaterial({ color: '#9c9b94', roughness: 0.85 }));
  const curbGeo = track(new THREE.BoxGeometry(84, 0.13, 0.22));
  const nearCurb = addShadowMesh(new THREE.Mesh(curbGeo, curbMat), true, true);
  nearCurb.position.set(0, 0.045, 6.48);
  root.add(nearCurb);
  const farCurb = addShadowMesh(new THREE.Mesh(curbGeo, curbMat), true, true);
  farCurb.position.set(0, 0.045, 14.52);
  root.add(farCurb);

  // Japanese Yellow Tactile Paving Strip (点字ブロック) at the crosswalk entrance
  const tactileMat = track(new THREE.MeshStandardMaterial({ color: '#c8a93e', roughness: 0.78 }));
  const tactilePad = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.01, 0.34)), tactileMat);
  tactilePad.position.set(-0.5, 0.105, 6.18);
  tactilePad.receiveShadow = true;
  root.add(tactilePad);

  // =========================================================================
  // 2. HAIR SALON SAKURA BUILDING SHELL & INTERIOR FLOOR/CEILING
  // =========================================================================
  const buildingWidth = 17.0; // X: -8.5 to +8.5
  const buildingDepth = 14.0; // Z: -12.0 to +2.0
  const floorY = 0.12;
  const ceilingY = 3.85;

  // Interior Warm Oak Floor
  const interiorFloor = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(buildingWidth, 0.08, buildingDepth)), oakFloorMat),
    false,
    true
  );
  interiorFloor.position.set(0, 0.08, -5.0); // top surface at y = 0.12
  root.add(interiorFloor);

  // Interior Ceiling Slab & Roof Parapet
  const ceilingMesh = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(buildingWidth + 0.4, 0.28, buildingDepth + 0.4)), ceilingMat),
    true,
    true
  );
  ceilingMesh.position.set(0, ceilingY + 0.14, -5.0);
  root.add(ceilingMesh);
  cameraOccluders.push(ceilingMesh);

  // Roof Parapet coping
  const roofParapet = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(buildingWidth + 0.5, 0.55, buildingDepth + 0.5)), brickMat),
    true,
    true
  );
  roofParapet.position.set(0, ceilingY + 0.42, -5.0);
  root.add(roofParapet);

  // Solid Back Wall (Z = -12.0) and Left/Right Side Walls (X = -8.5, +8.5)
  const backWall = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(buildingWidth + 0.4, ceilingY, 0.28)), brickMat),
    true,
    true
  );
  backWall.position.set(0, ceilingY / 2 + 0.08, -12.0);
  root.add(backWall);
  cameraOccluders.push(backWall);

  const leftWall = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.28, ceilingY, buildingDepth + 0.2)), brickMat),
    true,
    true
  );
  leftWall.position.set(-8.5, ceilingY / 2 + 0.08, -5.0);
  root.add(leftWall);
  cameraOccluders.push(leftWall);

  const rightWall = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.28, ceilingY, buildingDepth + 0.2)), brickMat),
    true,
    true
  );
  rightWall.position.set(8.5, ceilingY / 2 + 0.08, -5.0);
  root.add(rightWall);
  cameraOccluders.push(rightWall);

  // Colliders for outer building walls
  colliders.push(
    { minX: -8.8, maxX: 8.8, minZ: -12.3, maxZ: -11.7 }, // back
    { minX: -8.8, maxX: -8.25, minZ: -12.2, maxZ: 2.2 }, // left
    { minX: 8.25, maxX: 8.8, minZ: -12.2, maxZ: 2.2 }  // right
  );

  // =========================================================================
  // 3. BLOCK 1 HERO FACADE: WOOD SLATS, BRICK PIERS, GLASS WINDOWS & DOOR
  // =========================================================================
  // Front Z = +2.0
  // Left Pillar (X: -8.65 to -7.65) & Right Pillar (X: +7.65 to +8.65)
  const pillarGeo = track(new THREE.BoxGeometry(1.05, ceilingY + 0.55, 0.46));
  const leftPillar = addShadowMesh(new THREE.Mesh(pillarGeo, brickMat), true, true);
  leftPillar.position.set(-8.12, (ceilingY + 0.55) / 2 + 0.08, 2.0);
  root.add(leftPillar);
  cameraOccluders.push(leftPillar);

  const rightPillar = addShadowMesh(new THREE.Mesh(pillarGeo, brickMat), true, true);
  rightPillar.position.set(8.12, (ceilingY + 0.55) / 2 + 0.08, 2.0);
  root.add(rightPillar);
  cameraOccluders.push(rightPillar);

  // Upper Fascia Backing & Vertical Cedar Wood Slats (Y: 3.12 to 4.42)
  const upperFasciaBack = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(15.3, 1.32, 0.34)), darkBronzeMat),
    true,
    true
  );
  upperFasciaBack.position.set(0, 3.76, 2.0);
  root.add(upperFasciaBack);
  cameraOccluders.push(upperFasciaBack);

  // Instanced Vertical Wood Slats across upper fascia + flanking vertical bays
  const upperSlatCount = 74;
  const slatGeo = track(new THREE.BoxGeometry(0.11, 1.24, 0.11));
  const upperSlats = new THREE.InstancedMesh(slatGeo, woodSlatMat, upperSlatCount);
  upperSlats.castShadow = true;
  upperSlats.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < upperSlatCount; i++) {
    const sx = -7.5 + i * (15.0 / (upperSlatCount - 1));
    dummy.position.set(sx, 3.76, 2.18);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    upperSlats.setMatrixAt(i, dummy.matrix);
  }
  upperSlats.instanceMatrix.needsUpdate = true;
  upperSlats.computeBoundingSphere();
  root.add(upperSlats);

  // Vertical wood slat accents flanking entrance door (X: -1.65..-1.25 and +1.25..+1.65)
  const sideSlatGeo = track(new THREE.BoxGeometry(0.085, 2.98, 0.14));
  const sideSlatPositions = [-1.62, -1.48, -1.34, 1.34, 1.48, 1.62];
  for (const sx of sideSlatPositions) {
    const slat = addShadowMesh(new THREE.Mesh(sideSlatGeo, woodSlatMat), true, true);
    slat.position.set(sx, 1.61, 2.06);
    root.add(slat);
  }

  // Storefront Knee Walls (brick/plaster beneath glass windows)
  const leftKneeWall = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(5.9, 0.48, 0.32)), brickMat),
    true,
    true
  );
  leftKneeWall.position.set(-4.68, 0.34, 2.0);
  root.add(leftKneeWall);
  cameraOccluders.push(leftKneeWall);

  const rightKneeWall = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(5.9, 0.48, 0.32)), brickMat),
    true,
    true
  );
  rightKneeWall.position.set(4.68, 0.34, 2.0);
  root.add(rightKneeWall);
  cameraOccluders.push(rightKneeWall);

  // Front Wall Colliders (leaving doorway X: -0.62 to +0.62 open when door is opened!)
  colliders.push(
    { minX: -8.6, maxX: -0.68, minZ: 1.72, maxZ: 2.3 },
    { minX: 0.68, maxX: 8.6, minZ: 1.72, maxZ: 2.3 }
  );

  // Dark Bronze Window Mullion Frames + Transparent Storefront Glass (Left & Right)
  const buildWindowBay = (centerX: number, bayWidth: number) => {
    const bayGroup = new THREE.Group();
    bayGroup.position.set(centerX, 0, 2.0);

    const frameTop = addShadowMesh(
      new THREE.Mesh(track(new THREE.BoxGeometry(bayWidth, 0.09, 0.16)), darkBronzeMat),
      true,
      true
    );
    frameTop.position.set(0, 3.06, 0);
    bayGroup.add(frameTop);

    const frameBot = addShadowMesh(
      new THREE.Mesh(track(new THREE.BoxGeometry(bayWidth, 0.08, 0.18)), darkBronzeMat),
      true,
      true
    );
    frameBot.position.set(0, 0.59, 0);
    bayGroup.add(frameBot);

    const sideFrameGeo = track(new THREE.BoxGeometry(0.08, 2.52, 0.16));
    for (const mx of [-bayWidth / 2 + 0.04, 0, bayWidth / 2 - 0.04]) {
      const mullion = addShadowMesh(new THREE.Mesh(sideFrameGeo, darkBronzeMat), true, true);
      mullion.position.set(mx, 1.82, 0);
      bayGroup.add(mullion);
    }

    const glassPane = new THREE.Mesh(track(new THREE.BoxGeometry(bayWidth - 0.12, 2.42, 0.025)), glassMat);
    glassPane.position.set(0, 1.82, 0);
    glassPane.renderOrder = 4;
    bayGroup.add(glassPane);

    root.add(bayGroup);
  };

  buildWindowBay(-4.68, 5.85);
  buildWindowBay(4.68, 5.85);

  // Entrance Portal Frame & Architectural Canopy Eave (屋簷)
  const portalTop = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(2.52, 0.16, 0.34)), darkBronzeMat),
    true,
    true
  );
  portalTop.position.set(0, 3.02, 2.0);
  root.add(portalTop);

  const portalLeft = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.95, 0.28)), darkBronzeMat),
    true,
    true
  );
  portalLeft.position.set(-1.18, 1.56, 2.0);
  root.add(portalLeft);

  const portalRight = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.95, 0.28)), darkBronzeMat),
    true,
    true
  );
  portalRight.position.set(1.18, 1.56, 2.0);
  root.add(portalRight);

  // Fixed Sidelight Glass Panel beside the swinging door (X: +0.58 to +1.12)
  const sidelightGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 2.75, 0.025)), glassMat);
  sidelightGlass.position.set(0.84, 1.52, 2.0);
  sidelightGlass.renderOrder = 4;
  root.add(sidelightGlass);

  const sidelightDivider = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 2.86, 0.18)), darkBronzeMat),
    true,
    true
  );
  sidelightDivider.position.set(0.58, 1.55, 2.0);
  root.add(sidelightDivider);

  // Projecting Entrance & Window Canopy Eave (Z: +2.05 to +2.85)
  const canopyGroup = new THREE.Group();
  const canopyDeck = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(15.8, 0.09, 0.92)), darkBronzeMat),
    true,
    true
  );
  canopyDeck.position.set(0, 3.16, 2.52);
  canopyGroup.add(canopyDeck);

  const canopyWoodSoffit = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(15.5, 0.04, 0.82)), solidTimberMat),
    false,
    true
  );
  canopyWoodSoffit.position.set(0, 3.10, 2.50);
  canopyGroup.add(canopyWoodSoffit);
  root.add(canopyGroup);

  // --- Animated Wood-Framed Glass Door (hinged at X = -1.10, Z = +2.0, width = 1.62m) ---
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.10, 0.12, 2.0);
  root.add(doorPivot);

  const doorWidth = 1.62;
  const doorHeight = 2.78;
  const doorLeaf = new THREE.Group();
  doorPivot.add(doorLeaf);

  // Wood door stiles & rails
  const stileGeo = track(new THREE.BoxGeometry(0.11, doorHeight, 0.075));
  const leftStile = addShadowMesh(new THREE.Mesh(stileGeo, solidTimberMat), true, true);
  leftStile.position.set(0.055, doorHeight / 2, 0);
  doorLeaf.add(leftStile);

  const rightStile = addShadowMesh(new THREE.Mesh(stileGeo, solidTimberMat), true, true);
  rightStile.position.set(doorWidth - 0.055, doorHeight / 2, 0);
  doorLeaf.add(rightStile);

  const topRail = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(doorWidth - 0.22, 0.14, 0.075)), solidTimberMat),
    true,
    true
  );
  topRail.position.set(doorWidth / 2, doorHeight - 0.07, 0);
  doorLeaf.add(topRail);

  const botRail = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(doorWidth - 0.22, 0.24, 0.075)), solidTimberMat),
    true,
    true
  );
  botRail.position.set(doorWidth / 2, 0.12, 0);
  doorLeaf.add(botRail);

  const doorGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(doorWidth - 0.22, doorHeight - 0.38, 0.022)),
    glassMat
  );
  doorGlass.position.set(doorWidth / 2, doorHeight / 2 + 0.05, 0);
  doorGlass.renderOrder = 5;
  doorLeaf.add(doorGlass);

  // Brushed Brass Pull Handles (inside & outside)
  const handleGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 12));
  const outerHandle = addShadowMesh(new THREE.Mesh(handleGeo, brushedBrassMat), true, false);
  outerHandle.position.set(doorWidth - 0.19, 1.15, 0.075);
  doorLeaf.add(outerHandle);

  const innerHandle = addShadowMesh(new THREE.Mesh(handleGeo, brushedBrassMat), true, false);
  innerHandle.position.set(doorWidth - 0.19, 1.15, -0.075);
  doorLeaf.add(innerHandle);

  // Hanging OPEN / 営業中 Plaque on the Glass Door
  const openSignMat = track(
    new THREE.MeshStandardMaterial({
      map: openSignTex,
      roughness: 0.42,
      metalness: 0.08,
    })
  );
  const openPlaque = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.23, 0.025)), [
      solidTimberMat,
      solidTimberMat,
      solidTimberMat,
      solidTimberMat,
      openSignMat,
      openSignMat,
    ]),
    true,
    true
  );
  openPlaque.position.set(doorWidth / 2, 1.56, 0.032);
  doorLeaf.add(openPlaque);

  // Invisible raycast proxy for easy clicking on the door
  const doorHitProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(doorWidth, doorHeight, 0.24)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  doorHitProxy.position.set(doorWidth / 2, doorHeight / 2, 0);
  doorHitProxy.layers.enable(1);
  doorLeaf.add(doorHitProxy);

  interactives.push({
    id: 'door',
    label: '沙龍正門',
    object: doorHitProxy,
  });

  const doorCollider: ColliderBox = {
    minX: -1.15,
    maxX: 0.72,
    minZ: 1.78,
    maxZ: 2.25,
    isDoor: true,
  };
  colliders.push(doorCollider);

  // =========================================================================
  // 4. 3D ILLUMINATED FASCIA SIGN & SCULPTED ICON LIGHTBOX
  // =========================================================================
  const signGroup = new THREE.Group();
  signGroup.position.set(0, 3.74, 2.38);

  const signHousing = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 1.06, 0.22)), darkBronzeMat),
    true,
    true
  );
  signGroup.add(signHousing);

  const signBrassTrim = addShadowMesh(
    new THREE.Mesh(track(new THREE.BoxGeometry(5.26, 1.12, 0.06)), brushedBrassMat),
    true,
    false
  );
  signBrassTrim.position.z = -0.04;
  signGroup.add(signBrassTrim);

  // Calibrated emissive signboard (exceeds 0.92 bloom threshold gently at night)
  const mainSignFaceMat = track(
    new THREE.MeshStandardMaterial({
      map: mainSignTex,
      emissiveMap: mainSignTex,
      emissive: new THREE.Color('#fff1dc'),
      emissiveIntensity: 0.14,
      roughness: 0.35,
      metalness: 0.05,
    })
  );
  rig.registerEmissive({
    material: mainSignFaceMat,
    dayIntensity: 0.14,
    duskIntensity: 0.65,
    nightIntensity: 1.06,
  });

  const mainSignFace = new THREE.Mesh(track(new THREE.PlaneGeometry(4.98, 0.88)), mainSignFaceMat);
  mainSignFace.position.z = 0.115;
  signGroup.add(mainSignFace);
  root.add(signGroup);

  // Projecting 3D Icon Lightbox (Scissors, Hairdryer & Sakura) on left facade pier
  const lightboxGroup = new THREE.Group();
  lightboxGroup.position.set(-2.35, 2.66, 2.46);

  // Forged iron mounting brackets
  const bracketGeo = track(new THREE.BoxGeometry(0.12, 0.08, 0.56));
  const bracketTop = addShadowMesh(new THREE.Mesh(bracketGeo, darkBronzeMat), true, true);
  bracketTop.position.set(0, 0.24, -0.22);
  lightboxGroup.add(bracketTop);
  const bracketBot = addShadowMesh(new THREE.Mesh(bracketGeo, darkBronzeMat), true, true);
  bracketBot.position.set(0, -0.24, -0.22);
  lightboxGroup.add(bracketBot);

  // Circular 3D Lightbox drum facing street along X (visible from both approaches)
  const lightboxDrum = addShadowMesh(
    new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 36)), darkBronzeMat),
    true,
    true
  );
  lightboxDrum.rotation.z = Math.PI / 2;
  lightboxGroup.add(lightboxDrum);

  const lightboxFaceMat = track(
    new THREE.MeshStandardMaterial({
      map: iconLightboxTex,
      emissiveMap: iconLightboxTex,
      emissive: new THREE.Color('#ffe9d2'),
      emissiveIntensity: 0.14,
      roughness: 0.3,
    })
  );
  rig.registerEmissive({
    material: lightboxFaceMat,
    dayIntensity: 0.14,
    duskIntensity: 0.68,
    nightIntensity: 1.08,
  });

  const lightboxFaceGeo = track(new THREE.CircleGeometry(0.38, 36));
  const faceRight = new THREE.Mesh(lightboxFaceGeo, lightboxFaceMat);
  faceRight.rotation.y = Math.PI / 2;
  faceRight.position.x = 0.085;
  lightboxGroup.add(faceRight);

  const faceLeft = new THREE.Mesh(lightboxFaceGeo, lightboxFaceMat);
  faceLeft.rotation.y = -Math.PI / 2;
  faceLeft.position.x = -0.085;
  lightboxGroup.add(faceLeft);

  lightboxGroup.layers.enable(1);
  root.add(lightboxGroup);

  // =========================================================================
  // 5. SIDEWALK PLANTERS (GREEN FOLIAGE & SAKURA), WALL SCONCES & STREETLAMPS
  // =========================================================================
  const planterWoodMat = track(new THREE.MeshStandardMaterial({ color: '#69472e', roughness: 0.72 }));
  const soilMat = track(new THREE.MeshStandardMaterial({ color: '#382a20', roughness: 0.95 }));
  const leafMatA = track(new THREE.MeshStandardMaterial({ color: '#4d6f49', roughness: 0.78 }));
  const leafMatB = track(new THREE.MeshStandardMaterial({ color: '#618558', roughness: 0.75 }));
  const sakuraBloomMat = track(new THREE.MeshStandardMaterial({ color: '#e8a8b4', roughness: 0.65 }));

  const createPlanter = (px: number, pz: number) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, 0.10, pz); // bottom-center flush on sidewalk y=0.10

    const box = addShadowMesh(new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.44, 0.56)), planterWoodMat), true, true);
    box.position.y = 0.22;
    pGroup.add(box);

    const rim = addShadowMesh(new THREE.Mesh(track(new THREE.BoxGeometry(0.98, 0.06, 0.62)), darkBronzeMat), true, true);
    rim.position.y = 0.45;
    pGroup.add(rim);

    const soil = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.04, 0.48)), soilMat);
    soil.position.y = 0.42;
    pGroup.add(soil);

    // Multi-part sculpted shrubs & delicate blossom accents
    const shrubOffsets: Array<[number, number, number, number]> = [
      [-0.24, 0.58, 0.04, 0.20],
      [0.02, 0.65, -0.04, 0.24],
      [0.25, 0.56, 0.05, 0.19],
      [-0.10, 0.72, 0.02, 0.17],
      [0.14, 0.70, -0.02, 0.16],
    ];
    shrubOffsets.forEach(([sx, sy, sz, sr], idx) => {
      const puff = addShadowMesh(
        new THREE.Mesh(track(new THREE.DodecahedronGeometry(sr, 1)), idx % 2 === 0 ? leafMatA : leafMatB),
        true,
        true
      );
      puff.position.set(sx, sy, sz);
      pGroup.add(puff);
    });

    // Small sakura blossoms atop shrubs
    const bloomPositions: Array<[number, number, number]> = [
      [-0.18, 0.78, 0.11],
      [0.08, 0.87, 0.04],
      [0.24, 0.72, 0.14],
    ];
    for (const [bx, by, bz] of bloomPositions) {
      const bloom = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 8, 8)), sakuraBloomMat);
      bloom.position.set(bx, by, bz);
      pGroup.add(bloom);
    }

    root.add(pGroup);
    colliders.push({ minX: px - 0.52, maxX: px + 0.52, minZ: pz - 0.34, maxZ: pz + 0.34 });
  };

  createPlanter(-1.95, 2.55);
  createPlanter(1.95, 2.55);

  // Exterior Warm Wall Sconces
  const buildWallSconce = (wx: number, wy: number, wz: number) => {
    const sGroup = new THREE.Group();
    sGroup.position.set(wx, wy, wz);

    const mount = addShadowMesh(new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.22, 0.08)), darkBronzeMat), true, false);
    sGroup.add(mount);

    const shade = addShadowMesh(
      new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.13, 0.18, 16)), darkBronzeMat),
      true,
      false
    );
    shade.position.set(0, 0.02, 0.12);
    sGroup.add(shade);

    const bulbMat = track(
      new THREE.MeshStandardMaterial({
        color: '#ffe8c2',
        emissive: new THREE.Color('#ffbd6b'),
        emissiveIntensity: 0.05,
        roughness: 0.25,
      })
    );
    rig.registerEmissive({
      material: bulbMat,
      dayIntensity: 0.05,
      duskIntensity: 0.85,
      nightIntensity: 1.35,
    });

    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 12, 12)), bulbMat);
    bulb.position.set(0, -0.05, 0.12);
    sGroup.add(bulb);

    const pLight = new THREE.PointLight('#ffbf73', 0, 7.5, 1.8);
    pLight.position.set(0, -0.1, 0.22);
    sGroup.add(pLight);
    rig.registerLight({ light: pLight, dayIntensity: 0, duskIntensity: 1.3, nightIntensity: 2.8 });

    root.add(sGroup);
  };

  buildWallSconce(-1.45, 2.38, 2.16);
  buildWallSconce(1.45, 2.38, 2.16);
  buildWallSconce(-7.95, 2.45, 2.25);
  buildWallSconce(7.95, 2.45, 2.25);

  // Japanese Streetlamps along the sidewalk curb
  const buildStreetlamp = (lx: number, lz: number) => {
    const lampGroup = new THREE.Group();
    lampGroup.position.set(lx, 0.10, lz);

    const base = addShadowMesh(
      new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.45, 16)), darkBronzeMat),
      true,
      true
    );
    base.position.y = 0.225;
    lampGroup.add(base);

    const pole = addShadowMesh(
      new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.075, 3.6, 14)), darkBronzeMat),
      true,
      true
    );
    pole.position.y = 2.05;
    lampGroup.add(pole);

    const arm = addShadowMesh(new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.08, 0.65)), darkBronzeMat), true, true);
    arm.position.set(0, 3.82, 0.25);
    lampGroup.add(arm);

    const head = addShadowMesh(
      new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.18, 0.14, 16)), darkBronzeMat),
      true,
      false
    );
    head.position.set(0, 3.75, 0.52);
    lampGroup.add(head);

    const diffuserMat = track(
      new THREE.MeshStandardMaterial({
        color: '#fff1d6',
        emissive: new THREE.Color('#ffd08a'),
        emissiveIntensity: 0.04,
        roughness: 0.3,
      })
    );
    rig.registerEmissive({
      material: diffuserMat,
      dayIntensity: 0.04,
      duskIntensity: 0.88,
      nightIntensity: 1.45,
    });

    const diffuser = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.14, 0.1, 16)), diffuserMat);
    diffuser.position.set(0, 3.66, 0.52);
    lampGroup.add(diffuser);

    const sLight = new THREE.PointLight('#ffd294', 0, 14, 1.6);
    sLight.position.set(0, 3.5, 0.52);
    lampGroup.add(sLight);
    rig.registerLight({ light: sLight, dayIntensity: 0, duskIntensity: 2.2, nightIntensity: 5.5 });

    root.add(lampGroup);
    colliders.push({ minX: lx - 0.22, maxX: lx + 0.22, minZ: lz - 0.22, maxZ: lz + 0.22 });
  };

  buildStreetlamp(-7.4, 5.95);
  buildStreetlamp(7.4, 5.95);

  // =========================================================================
  // 6. RESERVED 7 INTERIOR SALON ZONES (FOUNDATIONS VISIBLE THROUGH WINDOWS)
  // =========================================================================
  const interiorLightPositions: Array<[number, number, number, number]> = [
    [0, 3.35, -1.2, 4.8],   // Reception & Entrance glow
    [-5.2, 3.35, -2.5, 5.2], // Styling Mirrors left bay
    [4.6, 3.35, -0.5, 2.5],  // Retail & Window display bay (balanced with shelf LEDs)
    [5.2, 3.1, -5.2, 0.7],   // Subtle ambient base for Shampoo Spa (main cove lights in shampooLounge)
    [0, 3.35, -6.8, 1.4],    // Subtle fill for Color bar & rear hall (CRI pendant lights in colorMixingBar)
  ];
  for (const [ix, iy, iz, nightInt] of interiorLightPositions) {
    const iLight = new THREE.PointLight('#ffd7a6', 0.85, 11, 1.7);
    iLight.position.set(ix, iy, iz);
    root.add(iLight);
    rig.registerLight({
      light: iLight,
      dayIntensity: 0.9,
      duskIntensity: nightInt * 0.72,
      nightIntensity: nightInt,
    });
  }

  // ZONE 2: Refined Entrance Mat, Globe Pendants, Waiting Lounge, Reception Counter + NPC & Style Lookbook Wall
  const receptionLounge = buildReceptionAndLookbook(
    rig,
    colliders,
    cameraOccluders,
    interactives,
    woodSlatMat,
    darkBronzeMat,
    brushedBrassMat
  );

  // ZONE 3: Refined Styling Mirrors, Hydraulic Leather Chairs, Tool Carts & Stylist NPC
  const stylingStations = buildStylingStations(
    rig,
    colliders,
    cameraOccluders,
    interactives,
    solidTimberMat,
    darkBronzeMat,
    brushedBrassMat
  );
  // ZONE 4: Refined Shampoo Lounge, Full-Flat Reclining Beds, Ceramic Basins, Care Counter & Steamer
  const shampooLounge = buildShampooLounge(
    rig,
    colliders,
    cameraOccluders,
    interactives,
    brushedBrassMat
  );

  // ZONE 5: Refined Color & Perm Mixing Bar, Dye Tube Rack, Swatch Wall, Instruments & Infrared Processor
  const colorMixingBar = buildColorMixingBar(
    rig,
    colliders,
    cameraOccluders,
    interactives,
    solidTimberMat,
    darkBronzeMat,
    brushedBrassMat
  );

  // ZONE 6: Refined Hair Care Retail Shelf, Gift Set Table, Tester Table & Consultant NPC
  const retailDisplay = buildRetailDisplay(
    rig,
    colliders,
    cameraOccluders,
    interactives,
    solidTimberMat,
    darkBronzeMat,
    brushedBrassMat
  );

  // ZONE 7: Refined VIP Private Styling Suite, Staff Corridor & Stylist Prep Room
  const vipAndPrep = buildVipAndPrepRoom(
    rig,
    colliders,
    cameraOccluders,
    interactives,
    solidTimberMat,
    darkBronzeMat,
    brushedBrassMat,
    interiorWallMat
  );

  // ZONE 8: Refined Customer Restroom & Back Towel Laundry Room
  const restroomLaundry = buildRestroomLaundry(
    rig,
    colliders,
    cameraOccluders,
    interactives,
    solidTimberMat,
    darkBronzeMat,
    brushedBrassMat,
    interiorWallMat
  );

  // 8-ZONE JAPANESE TOUR HOTSPOTS & FULL-SALON GROUND CONTACT SHADOWS
  const tourHotspots = buildTourHotspotsAndContactShadows(rig, interactives);

  // =========================================================================
  // 7. NEIGHBORHOOD URBAN CONTEXT (PREVENTING FLOATING-IN-VOID FEEL)
  // =========================================================================
  const neighborWallMat = track(new THREE.MeshStandardMaterial({ color: '#9c958a', roughness: 0.92 }));
  const neighborDarkMat = track(new THREE.MeshStandardMaterial({ color: '#69655f', roughness: 0.9 }));
  const neighborBuildings: Array<[number, number, number, number, number, boolean]> = [
    [-16.5, -4.5, 13.0, 6.2, 13.5, false],
    [16.5, -4.5, 13.0, 5.8, 13.5, true],
    [-14.0, 22.0, 14.0, 6.5, 9.0, true],
    [2.0, 22.5, 14.0, 5.4, 9.5, false],
    [17.5, 22.0, 13.0, 7.2, 9.0, true],
  ];
  for (const [bx, bz, bw, bh, bd, dark] of neighborBuildings) {
    const bMesh = addShadowMesh(
      new THREE.Mesh(track(new THREE.BoxGeometry(bw, bh, bd)), dark ? neighborDarkMat : neighborWallMat),
      true,
      true
    );
    bMesh.position.set(bx, bh / 2 - 0.04, bz);
    root.add(bMesh);
  }

  // =========================================================================
  // 8. CAMERA ZONE DEFINITIONS (Auto-Shorten 2.5m -> 1.7m near counter/sofa/wall/aisles)
  // =========================================================================
  const cameraZones: CameraBoundsZone[] = [
    // Reception desk front -> 1.7m
    { id: 'reception', minX: -0.6, maxX: 3.1, minZ: -3.2, maxZ: -0.6, targetDistance: 1.7, ceilingY },
    // Waiting lounge sofa & tea table -> 1.7m
    { id: 'waiting', minX: -3.5, maxX: -0.9, minZ: -1.4, maxZ: 1.4, targetDistance: 1.7, ceilingY },
    // Style lookbook & color chart wall -> 1.7m
    { id: 'lookbook', minX: 3.3, maxX: 6.0, minZ: -2.6, maxZ: -0.5, targetDistance: 1.7, ceilingY },
    // Hair care retail shelf, gift sets & tester table -> 1.7m
    { id: 'retail', minX: 5.9, maxX: 8.5, minZ: -2.0, maxZ: 1.8, targetDistance: 1.7, ceilingY },
    // Left styling mirror aisle -> tighter 1.7m camera
    { id: 'styling', minX: -8.5, maxX: -2.6, minZ: -8.0, maxZ: 1.8, targetDistance: 1.7, ceilingY },
    // Right shampoo spa aisle -> tighter 1.7m camera
    { id: 'shampoo', minX: 3.4, maxX: 8.5, minZ: -8.0, maxZ: -2.0, targetDistance: 1.7, ceilingY },
    // Color & perm mixing bar & heating aisle -> tighter 1.7m camera
    { id: 'color', minX: -3.4, maxX: 3.3, minZ: -8.0, maxZ: -4.2, targetDistance: 1.7, ceilingY },
    // VIP Private Styling Suite -> 1.7m camera
    { id: 'vip', minX: -8.5, maxX: -2.05, minZ: -12.0, maxZ: -8.0, targetDistance: 1.7, ceilingY },
    // Staff Corridor & Stylist Prep Room -> 1.7m camera
    { id: 'prep', minX: -2.05, maxX: 4.2, minZ: -12.0, maxZ: -8.0, targetDistance: 1.7, ceilingY },
    // Customer Restroom & Back Towel Laundry Room -> 1.7m camera
    { id: 'laundry', minX: 4.2, maxX: 8.5, minZ: -12.0, maxZ: -8.0, targetDistance: 1.7, ceilingY },
    // Main salon reception & lobby -> 2.5m camera
    { id: 'lobby', minX: -8.5, maxX: 8.5, minZ: -12.0, maxZ: 2.0, targetDistance: 2.5, ceilingY },
  ];

  // Teleport Zones for HUD quick-jump
  const teleportZones: TeleportZone[] = [
    {
      id: 'exterior',
      label: '美髮店外觀與櫥窗',
      sublabel: '街景外觀 · 立體招牌 · 斑馬線',
      position: [-0.4, 0.1, 5.8],
      yaw: 0,
      category: 'outdoor',
    },
    {
      id: 'crosswalk',
      label: '外側斑馬線視角',
      sublabel: '對向人行道遠眺沙龍立面',
      position: [-0.5, 0.1, 15.2],
      yaw: 0,
      category: 'outdoor',
    },
    {
      id: 'entrance-reception',
      label: '迎賓玄關與接待櫃檯',
      sublabel: '預約櫃檯 · 候位沙發 · 迎賓熱茶',
      position: [-0.15, 0.12, 0.65],
      yaw: -0.28,
      category: 'reception',
      requiresDoorOpen: true,
    },
    {
      id: 'lookbook-wall',
      label: '髮型風格與色卡諮詢牆',
      sublabel: '髮型圖卡 · 染髮髮束色卡 · 諮詢平板',
      position: [5.0, 0.12, -0.35],
      yaw: 0,
      category: 'lookbook',
      requiresDoorOpen: true,
    },
    {
      id: 'styling',
      label: '剪髮造型鏡台區',
      sublabel: '沙龍鏡台 · 剪刀工具車 · 吹風造型設備',
      position: [-5.1, 0.12, -1.95],
      yaw: Math.PI / 2,
      category: 'styling',
      requiresDoorOpen: true,
    },
    {
      id: 'shampoo',
      label: '洗髮護髮按摩區',
      sublabel: '全躺式洗髮床 · 蒸氣護髮儀 · 頭皮SPA',
      position: [6.05, 0.12, -3.22],
      yaw: -0.14,
      category: 'shampoo',
      requiresDoorOpen: true,
    },
    {
      id: 'color',
      label: '染燙調配吧台與加熱區',
      sublabel: '染膏色卡牆 · 電子秤調色 · 遠紅外線加熱儀',
      position: [-0.65, 0.12, -6.65],
      yaw: -Math.PI * 0.78,
      category: 'back',
      requiresDoorOpen: true,
    },
    {
      id: 'retail',
      label: '美髮產品與禮盒試用區',
      sublabel: '美髮商品棚 · 洗護禮盒 · 護髮油試用台',
      position: [5.65, 0.12, -0.35],
      yaw: -Math.PI / 2,
      category: 'lookbook',
      requiresDoorOpen: true,
    },
    {
      id: 'vip-prep',
      label: 'VIP包廂與造型師準備室',
      sublabel: 'VIP特別個室 · 私人洗髮台 · 造型師準備室',
      position: [-4.60, 0.12, -9.55],
      yaw: Math.PI / 2,
      category: 'back',
      requiresDoorOpen: true,
    },
    {
      id: 'laundry',
      label: '洗手間與後場毛巾間',
      sublabel: 'お手洗い · 滾筒洗烘衣機 · 熱毛巾折疊台',
      position: [6.42, 0.12, -10.28],
      yaw: -0.32,
      category: 'back',
      requiresDoorOpen: true,
    },
  ];

  // Door swing state
  let currentDoorAngle = 0;

  function update(delta: number, doorOpen: boolean, elapsed: number) {
    // Smooth inward swing (-1.52 rad opens into the vestibule cleanly)
    const targetAngle = doorOpen ? -1.52 : 0;
    currentDoorAngle = THREE.MathUtils.damp(currentDoorAngle, targetAngle, 6.5, Math.min(delta, 0.08));
    doorPivot.rotation.y = currentDoorAngle;
    receptionLounge.update(elapsed);
    stylingStations.update(elapsed);
    shampooLounge.update(elapsed);
    colorMixingBar.update(elapsed);
    retailDisplay.update(elapsed);
    vipAndPrep.update(elapsed);
    restroomLaundry.update(elapsed);
    tourHotspots.update(elapsed);
  }

  function dispose() {
    tourHotspots.dispose();
    restroomLaundry.dispose();
    vipAndPrep.dispose();
    retailDisplay.dispose();
    colorMixingBar.dispose();
    shampooLounge.dispose();
    stylingStations.dispose();
    receptionLounge.dispose();
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  // Silence unused renderer warning if accessed via rig
  void renderer;

  return {
    colliders,
    cameraOccluders,
    cameraZones,
    interactives,
    doorPivot,
    doorCollider,
    teleportZones,
    receptionWorldPos: receptionLounge.receptionWorldPos,
    lookbookWorldPos: receptionLounge.lookbookWorldPos,
    waitingWorldPos: receptionLounge.waitingWorldPos,
    stylingPositions: stylingStations.stationPositions,
    shampooPositions: shampooLounge.shampooPositions,
    colorPositions: colorMixingBar.colorPositions,
    retailPositions: retailDisplay.retailPositions,
    vipPositions: vipAndPrep.vipPositions,
    prepPositions: vipAndPrep.prepPositions,
    laundryPositions: restroomLaundry.laundryPositions,
    update,
    dispose,
  };
}
