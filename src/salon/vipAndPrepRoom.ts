import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import {
  createDarkSlateTileTextures,
  createDesignNotebookTexture,
  createInteriorOakTextures,
  createLockerNameplateTexture,
  createStaffDoorPlaqueTexture,
  createStitchedLeatherTextures,
  createVipDoorPlaqueTexture,
  createVipMagazineTexture,
  createWalnutGrainTextures,
  createWovenCarpetTextures,
} from './textures';
import { ColliderBox, InteractiveTarget } from './types';

export interface VipAndPrepRoomResult {
  vipPositions: THREE.Vector3[];
  prepPositions: THREE.Vector3[];
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildVipAndPrepRoom(
  rig: EnvironmentRig,
  colliders: ColliderBox[],
  cameraOccluders: THREE.Object3D[],
  interactives: InteractiveTarget[],
  sharedTimberMat: THREE.MeshStandardMaterial,
  sharedDarkBronzeMat: THREE.MeshStandardMaterial,
  sharedBrassMat: THREE.MeshStandardMaterial,
  sharedWallMat: THREE.MeshStandardMaterial
): VipAndPrepRoomResult {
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

  // --- Shared Block 7 PBR Materials ---
  const carpetTex = trackPBR(createWovenCarpetTextures(anisotropy, 5, 3));
  const walnutTex = trackPBR(createWalnutGrainTextures(anisotropy, 1, 1));
  const vipLeatherTex = trackPBR(createStitchedLeatherTextures([178, 152, 128], anisotropy));
  const prepOakTex = trackPBR(createInteriorOakTextures(anisotropy, 3, 2));
  const corridorSlateTex = trackPBR(createDarkSlateTileTextures(anisotropy, 2, 4));

  const carpetMat = track(
    new THREE.MeshStandardMaterial({
      map: carpetTex.map,
      roughnessMap: carpetTex.roughnessMap,
      bumpMap: carpetTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.92,
      metalness: 0.01,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const walnutMat = track(
    new THREE.MeshStandardMaterial({
      map: walnutTex.map,
      roughnessMap: walnutTex.roughnessMap,
      bumpMap: walnutTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.50,
      metalness: 0.03,
    })
  );

  const vipLeatherMat = track(
    new THREE.MeshStandardMaterial({
      map: vipLeatherTex.map,
      roughnessMap: vipLeatherTex.roughnessMap,
      bumpMap: vipLeatherTex.bumpMap,
      bumpScale: 0.016,
      roughness: 0.54,
      metalness: 0.05,
    })
  );

  const prepOakMat = track(
    new THREE.MeshStandardMaterial({
      map: prepOakTex.map,
      roughnessMap: prepOakTex.roughnessMap,
      bumpMap: prepOakTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.62,
      metalness: 0.03,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const corridorSlateMat = track(
    new THREE.MeshStandardMaterial({
      map: corridorSlateTex.map,
      roughnessMap: corridorSlateTex.roughnessMap,
      bumpMap: corridorSlateTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.84,
      metalness: 0.03,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const flutedGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#dce4e2',
      roughness: 0.36,
      metalness: 0.03,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    })
  );

  const matteBlackMat = track(new THREE.MeshStandardMaterial({ color: '#242629', roughness: 0.44, metalness: 0.70 }));
  const charcoalFabricMat = track(new THREE.MeshStandardMaterial({ color: '#3b3d42', roughness: 0.86 }));
  const lockerSlateMat = track(new THREE.MeshStandardMaterial({ color: '#474a4f', roughness: 0.62, metalness: 0.25 }));
  const stainlessMat = track(new THREE.MeshStandardMaterial({ color: '#cfd6dc', roughness: 0.22, metalness: 0.92 }));
  const mirrorGlassMat = track(new THREE.MeshStandardMaterial({ color: '#c8d2d9', roughness: 0.08, metalness: 0.88 }));
  const creamBoucleMat = track(new THREE.MeshStandardMaterial({ color: '#ddd5c9', roughness: 0.88 }));
  const blushPillowMat = track(new THREE.MeshStandardMaterial({ color: '#cea0a7', roughness: 0.84 }));
  const ceramicBasinMat = track(new THREE.MeshStandardMaterial({ color: '#2b2d30', roughness: 0.24, metalness: 0.10 }));
  const creamThrowMat = track(new THREE.MeshStandardMaterial({ color: '#d7cfc3', roughness: 0.90 }));
  const porcelainMat = track(new THREE.MeshStandardMaterial({ color: '#e3dcd2', roughness: 0.28, metalness: 0.04 }));
  const sakuraTeaMat = track(
    new THREE.MeshPhysicalMaterial({ color: '#d48d98', roughness: 0.18, transmission: 0.25, transparent: true, opacity: 0.86 })
  );
  const marbleTrayMat = track(new THREE.MeshStandardMaterial({ color: '#dfd9cf', roughness: 0.34, metalness: 0.04 }));
  const dryerTitaniumMat = track(new THREE.MeshStandardMaterial({ color: '#9a7e7b', roughness: 0.28, metalness: 0.72 }));

  // Soft warm indirect light strip material (strictly calibrated below 0.92 bloom threshold)
  const warmCoveMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffdfae',
      emissive: new THREE.Color('#ffcb82'),
      emissiveIntensity: 0.18,
      roughness: 0.38,
    })
  );
  rig.registerEmissive({
    material: warmCoveMat,
    dayIntensity: 0.16,
    duskIntensity: 0.36,
    nightIntensity: 0.52,
  });

  // =========================================================================
  // 1. FLOORING: VIP WOVEN CARPET, STAFF CORRIDOR & PREP ROOM OAK FLOOR
  // =========================================================================
  const vipCarpet = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(6.24, 0.012, 3.52)), carpetMat),
    false,
    true
  );
  vipCarpet.position.set(-5.22, floorY + 0.006, -10.08);
  root.add(vipCarpet);

  // Brass threshold inlay at VIP sliding door (X: -5.05..-3.60, Z = -8.30)
  const vipThreshold = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 0.014, 0.16)), sharedBrassMat);
  vipThreshold.position.set(-4.32, floorY + 0.007, -8.30);
  root.add(vipThreshold);

  // Staff Corridor Slate Runner (X: -2.02..-0.35, Z: -11.84..-8.30)
  const corridorFloor = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.012, 3.54)), corridorSlateMat),
    false,
    true
  );
  corridorFloor.position.set(-1.18, floorY + 0.006, -10.07);
  root.add(corridorFloor);

  // Stylist Prep Room Warm Oak Floor (X: -0.35..+4.15, Z: -11.84..-8.30)
  const prepFloor = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(4.50, 0.012, 3.54)), prepOakMat),
    false,
    true
  );
  prepFloor.position.set(1.90, floorY + 0.006, -10.07);
  root.add(prepFloor);

  // =========================================================================
  // 2. ARCHITECTURAL PARTITIONS, FLUTED GLASS SCREENS & SLIDING DOOR (Z = -8.30)
  // =========================================================================
  const partitionHeight = ceilingY - floorY;

  // Helper to create a ribbed fluted glass + vertical wood slat partition bay
  const buildSlatFlutedBay = (
    width: number,
    height: number,
    slatCount: number,
    includeLowerWall: boolean
  ): THREE.Group => {
    const grp = new THREE.Group();
    const glassBottom = includeLowerWall ? 0.92 : 0.06;
    const glassH = height - glassBottom - 0.10;

    if (includeLowerWall) {
      const lower = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.92, 0.16)), sharedWallMat), true, true);
      lower.position.y = 0.46;
      grp.add(lower);
      cameraOccluders.push(lower);
    }

    const topFrame = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.10, 0.18)), walnutMat), true, true);
    topFrame.position.y = height - 0.05;
    grp.add(topFrame);

    // Fluted glass backing pane + subtle vertical ribs
    const pane = new THREE.Mesh(track(new THREE.BoxGeometry(width - 0.08, glassH, 0.024)), flutedGlassMat);
    pane.position.y = glassBottom + glassH / 2;
    pane.renderOrder = 2;
    grp.add(pane);
    cameraOccluders.push(pane);

    const slatGeo = track(new THREE.BoxGeometry(0.036, glassH, 0.072));
    for (let i = 0; i < slatCount; i++) {
      const t = (i + 0.5) / slatCount;
      const sx = -width / 2 + 0.08 + t * (width - 0.16);
      const slat = addShadow(new THREE.Mesh(slatGeo, walnutMat), true, true);
      slat.position.set(sx, glassBottom + glassH / 2, 0);
      grp.add(slat);
    }

    return grp;
  };

  // --- VIP Suite Front Partition Left (X: -8.36..-5.05, width = 3.31m) ---
  const vipFrontLeft = buildSlatFlutedBay(3.31, 2.52, 13, true);
  vipFrontLeft.position.set(-6.705, floorY, -8.30);
  root.add(vipFrontLeft);
  colliders.push({ minX: -8.40, maxX: -5.05, minZ: -8.42, maxZ: -8.18 });

  // Header soffit across VIP front (X: -8.36..-2.05, Y: 2.52..ceilingY)
  const vipFrontHeader = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(6.32, partitionHeight - 2.52, 0.18)), sharedWallMat),
    true,
    true
  );
  vipFrontHeader.position.set(-5.20, floorY + 2.52 + (partitionHeight - 2.52) / 2, -8.30);
  root.add(vipFrontHeader);
  cameraOccluders.push(vipFrontHeader);

  // --- VIP Suite Front Partition Right (X: -3.60..-2.05, width = 1.55m) ---
  const vipFrontRight = buildSlatFlutedBay(1.55, 2.52, 6, true);
  vipFrontRight.position.set(-2.825, floorY, -8.30);
  root.add(vipFrontRight);
  colliders.push({ minX: -3.60, maxX: -2.02, minZ: -8.42, maxZ: -8.18 });

  // --- VIP Fluted Glass & Wood-Frame Sliding Door (slid open to X: -6.38..-4.96, doorway X: -4.96..-3.60 open) ---
  const railBar = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(3.15, 0.06, 0.07)), sharedDarkBronzeMat), true, true);
  railBar.position.set(-4.95, floorY + 2.50, -8.16);
  root.add(railBar);

  const slidingDoorGroup = new THREE.Group();
  slidingDoorGroup.position.set(-5.67, floorY, -8.15);

  const doorW = 1.44;
  const doorH = 2.44;
  const doorStileGeo = track(new THREE.BoxGeometry(0.08, doorH, 0.055));
  const dStileL = addShadow(new THREE.Mesh(doorStileGeo, walnutMat), true, true);
  dStileL.position.set(-doorW / 2 + 0.04, doorH / 2, 0);
  slidingDoorGroup.add(dStileL);
  const dStileR = addShadow(new THREE.Mesh(doorStileGeo, walnutMat), true, true);
  dStileR.position.set(doorW / 2 - 0.04, doorH / 2, 0);
  slidingDoorGroup.add(dStileR);

  const dTop = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(doorW - 0.16, 0.12, 0.055)), walnutMat), true, true);
  dTop.position.set(0, doorH - 0.06, 0);
  slidingDoorGroup.add(dTop);
  const dBot = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(doorW - 0.16, 0.18, 0.055)), walnutMat), true, true);
  dBot.position.set(0, 0.09, 0);
  slidingDoorGroup.add(dBot);

  const doorPane = new THREE.Mesh(track(new THREE.BoxGeometry(doorW - 0.16, doorH - 0.30, 0.018)), flutedGlassMat);
  doorPane.position.set(0, doorH / 2 - 0.03, 0);
  doorPane.renderOrder = 3;
  slidingDoorGroup.add(doorPane);
  cameraOccluders.push(doorPane);

  // Fluted vertical glass ribs on the sliding door
  const fluteRibGeo = track(new THREE.CylinderGeometry(0.012, 0.012, doorH - 0.32, 6));
  for (let f = 0; f < 14; f++) {
    const fx = -doorW / 2 + 0.14 + (f / 13) * (doorW - 0.28);
    const rib = new THREE.Mesh(fluteRibGeo, flutedGlassMat);
    rib.position.set(fx, doorH / 2 - 0.03, 0.010);
    slidingDoorGroup.add(rib);
  }

  // Brushed brass recessed door handle
  const doorHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.028, 0.28, 0.072)), sharedBrassMat);
  doorHandle.position.set(doorW / 2 - 0.12, 1.08, 0);
  slidingDoorGroup.add(doorHandle);
  root.add(slidingDoorGroup);

  // High-Res Canvas VIP Door Plaque ("VIP PRIVATE SUITE / 特別個室")
  const vipPlaqueTex = track(createVipDoorPlaqueTexture(anisotropy));
  const vipPlaqueFrame = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.28, 0.03)), sharedBrassMat), true, true);
  vipPlaqueFrame.position.set(-3.18, floorY + 1.66, -8.17);
  root.add(vipPlaqueFrame);
  const vipPlaqueFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.52, 0.25)),
    track(new THREE.MeshStandardMaterial({ map: vipPlaqueTex, roughness: 0.44 }))
  );
  vipPlaqueFace.position.set(-3.18, floorY + 1.66, -8.152);
  root.add(vipPlaqueFace);

  // --- VIP East Wall separating VIP Suite from Staff Corridor (X = -2.08, Z = -10.08) ---
  const vipEastWall = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.18, partitionHeight, 3.56)), sharedWallMat),
    true,
    true
  );
  vipEastWall.position.set(-2.08, floorY + partitionHeight / 2, -10.08);
  root.add(vipEastWall);
  cameraOccluders.push(vipEastWall);
  colliders.push({ minX: -2.18, maxX: -1.96, minZ: -11.88, maxZ: -8.30 });

  // Vertical walnut slats lining the VIP interior side of the east wall
  const vipWallSlatGeo = track(new THREE.BoxGeometry(0.032, 2.75, 0.055));
  for (let i = 0; i < 16; i++) {
    const sz = -11.65 + (i / 15) * 3.10;
    const slat = addShadow(new THREE.Mesh(vipWallSlatGeo, walnutMat), false, true);
    slat.position.set(-2.19, floorY + 1.40, sz);
    root.add(slat);
  }

  // --- Staff Corridor Overhead Portal Beam (X: -2.00..-0.35, Z = -8.30, fully open walkway) ---
  const corridorHeader = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(1.66, partitionHeight - 2.52, 0.18)), sharedWallMat),
    true,
    true
  );
  corridorHeader.position.set(-1.175, floorY + 2.52 + (partitionHeight - 2.52) / 2, -8.30);
  root.add(corridorHeader);
  cameraOccluders.push(corridorHeader);

  const corridorArchBeam = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.09, 0.22)), walnutMat), true, true);
  corridorArchBeam.position.set(-1.175, floorY + 2.48, -8.30);
  root.add(corridorArchBeam);

  // --- Stylist Prep Room North Partition (Z = -8.30, X: -0.35..+4.15, width = 4.50m) ---
  const prepNorthWall = buildSlatFlutedBay(4.50, 2.52, 16, true);
  prepNorthWall.position.set(1.90, floorY, -8.30);
  root.add(prepNorthWall);
  colliders.push({ minX: -0.40, maxX: 4.18, minZ: -8.42, maxZ: -8.18 });

  const prepNorthHeader = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(4.50, partitionHeight - 2.52, 0.18)), sharedWallMat),
    true,
    true
  );
  prepNorthHeader.position.set(1.90, floorY + 2.52 + (partitionHeight - 2.52) / 2, -8.30);
  root.add(prepNorthHeader);
  cameraOccluders.push(prepNorthHeader);

  // --- Stylist Prep Room West Wall with 1.50m Open Doorway (X = -0.35, doorway Z: -10.65..-9.15) ---
  const prepWestNorthSeg = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.16, partitionHeight, 0.88)), sharedWallMat),
    true,
    true
  );
  prepWestNorthSeg.position.set(-0.35, floorY + partitionHeight / 2, -8.74);
  root.add(prepWestNorthSeg);
  cameraOccluders.push(prepWestNorthSeg);
  colliders.push({ minX: -0.46, maxX: -0.24, minZ: -9.18, maxZ: -8.30 });

  const prepWestSouthSeg = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.16, partitionHeight, 1.24)), sharedWallMat),
    true,
    true
  );
  prepWestSouthSeg.position.set(-0.35, floorY + partitionHeight / 2, -11.24);
  root.add(prepWestSouthSeg);
  cameraOccluders.push(prepWestSouthSeg);
  colliders.push({ minX: -0.46, maxX: -0.24, minZ: -11.88, maxZ: -10.62 });

  const prepDoorHeader = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.16, partitionHeight - 2.48, 1.50)), sharedWallMat),
    true,
    true
  );
  prepDoorHeader.position.set(-0.35, floorY + 2.48 + (partitionHeight - 2.48) / 2, -9.90);
  root.add(prepDoorHeader);
  cameraOccluders.push(prepDoorHeader);

  const prepDoorLintel = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.20, 0.08, 1.52)), walnutMat), true, true);
  prepDoorLintel.position.set(-0.35, floorY + 2.44, -9.90);
  root.add(prepDoorLintel);

  // Staff Prep Room Plaque ("STAFF ONLY · PREP ROOM / 準備室") visible in corridor & from main aisle
  const staffPlaqueTex = track(createStaffDoorPlaqueTexture(anisotropy));
  const staffPlaqueGroup = new THREE.Group();
  staffPlaqueGroup.position.set(-0.45, floorY + 1.66, -8.74);
  staffPlaqueGroup.rotation.y = -Math.PI / 2;
  const sPlaqueBack = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.24, 0.025)), sharedDarkBronzeMat), true, true);
  staffPlaqueGroup.add(sPlaqueBack);
  const sPlaqueFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.50, 0.21)),
    track(new THREE.MeshStandardMaterial({ map: staffPlaqueTex, roughness: 0.45 }))
  );
  sPlaqueFace.position.z = 0.015;
  staffPlaqueGroup.add(sPlaqueFace);
  root.add(staffPlaqueGroup);

  const corridorSignFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.52, 0.22)),
    track(new THREE.MeshStandardMaterial({ map: staffPlaqueTex, roughness: 0.45 }))
  );
  corridorSignFace.position.set(0.08, floorY + 1.66, -8.17);
  root.add(corridorSignFace);

  // --- Prep Room East Wall separating Prep Room from Reserved Block 8 (X = +4.15) ---
  const prepEastWall = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.18, partitionHeight, 3.56)), sharedWallMat),
    true,
    true
  );
  prepEastWall.position.set(4.15, floorY + partitionHeight / 2, -10.08);
  root.add(prepEastWall);
  cameraOccluders.push(prepEastWall);
  colliders.push({ minX: 4.05, maxX: 4.25, minZ: -11.88, maxZ: -8.30 });

  // =========================================================================
  // 3. VIP SUITE LIGHTING & LUXURY ONE-STOP FACILITIES
  // =========================================================================
  // Warm cove ceiling tray in VIP Suite
  const vipCoveTray = new THREE.Mesh(track(new THREE.BoxGeometry(4.40, 0.06, 2.20)), walnutMat);
  vipCoveTray.position.set(-5.22, ceilingY - 0.10, -10.12);
  root.add(vipCoveTray);

  const vipStripX = track(new THREE.BoxGeometry(4.46, 0.022, 0.04));
  const vipStripZ = track(new THREE.BoxGeometry(0.04, 0.022, 2.26));
  for (const zOff of [-1.11, 1.11]) {
    const s = new THREE.Mesh(vipStripX, warmCoveMat);
    s.position.set(-5.22, ceilingY - 0.065, -10.12 + zOff);
    root.add(s);
  }
  for (const xOff of [-2.24, 2.24]) {
    const s = new THREE.Mesh(vipStripZ, warmCoveMat);
    s.position.set(-5.22 + xOff, ceilingY - 0.065, -10.12);
    root.add(s);
  }

  for (const [lx, lz] of [
    [-6.35, -10.15],
    [-3.65, -10.25],
  ]) {
    const vipLight = new THREE.PointLight('#ffdfb4', 0.72, 6.2, 1.75);
    vipLight.position.set(lx, 3.12, lz);
    root.add(vipLight);
    rig.registerLight({ light: vipLight, dayIntensity: 0.72, duskIntensity: 1.05, nightIntensity: 1.45 });
  }

  // --- 3A. VIP Matte-Wood Warm Backlit Mirror + Vanity + Electric Leather Chair + Tool Cart ---
  const vipMirrorGroup = new THREE.Group();
  vipMirrorGroup.position.set(-8.10, floorY, -10.15);

  const mBacking = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.42, 1.12)), walnutMat), true, true);
  mBacking.position.set(0, 1.48, 0);
  vipMirrorGroup.add(mBacking);

  const mHalo = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 1.36, 1.06)), warmCoveMat);
  mHalo.position.set(0.025, 1.48, 0);
  vipMirrorGroup.add(mHalo);

  const mFrame = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 1.28, 0.96)), sharedTimberMat), true, true);
  mFrame.position.set(0.04, 1.48, 0);
  vipMirrorGroup.add(mFrame);

  const mGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(0.86, 1.18)), mirrorGlassMat);
  mGlass.rotation.y = Math.PI / 2;
  mGlass.position.set(0.06, 1.48, 0);
  vipMirrorGroup.add(mGlass);

  // Floating oak vanity shelf
  const vShelf = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.055, 1.26)), walnutMat), true, true);
  vShelf.position.set(0.20, 0.76, 0);
  vipMirrorGroup.add(vShelf);

  // Marble organizer tray & rolled towel
  const mTray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.20, 0.018, 0.34)), marbleTrayMat), true, true);
  mTray.position.set(0.20, 0.798, -0.34);
  vipMirrorGroup.add(mTray);
  const vTowel = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 12)), creamThrowMat), true, true);
  vTowel.rotation.z = Math.PI / 2;
  vTowel.position.set(0.20, 0.835, -0.34);
  vipMirrorGroup.add(vTowel);

  // High-end negative-ion hairdryer on brass dock (composite 4-part)
  const dryerStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.052, 0.018, 16)), sharedBrassMat);
  dryerStand.position.set(0.22, 0.798, 0.36);
  vipMirrorGroup.add(dryerStand);
  const dryerArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 10)), sharedBrassMat);
  dryerArm.position.set(0.22, 0.88, 0.36);
  vipMirrorGroup.add(dryerArm);
  const dryerHead = addShadow(
    new THREE.Mesh(track(new THREE.TorusGeometry(0.036, 0.018, 10, 20)), dryerTitaniumMat),
    true,
    true
  );
  dryerHead.rotation.y = Math.PI / 2;
  dryerHead.position.set(0.22, 0.99, 0.36);
  vipMirrorGroup.add(dryerHead);
  const dryerHandle = addShadow(
    new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 12)), matteBlackMat),
    true,
    true
  );
  dryerHandle.position.set(0.22, 0.90, 0.36);
  vipMirrorGroup.add(dryerHandle);

  root.add(vipMirrorGroup);

  // Luxury Beige-Brown Leather Electric Styling Chair (X = -6.92, Z = -10.15, facing -X)
  const vipChairGroup = new THREE.Group();
  vipChairGroup.position.set(-6.92, floorY, -10.15);
  vipChairGroup.rotation.y = -Math.PI / 2;

  const chairBase = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.30, 0.32, 0.045, 24)), sharedBrassMat), true, true);
  chairBase.position.y = 0.022;
  vipChairGroup.add(chairBase);
  const chairColumn = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.085, 0.40, 16)), sharedDarkBronzeMat), true, true);
  chairColumn.position.y = 0.24;
  vipChairGroup.add(chairColumn);

  const seatCushion = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.14, 0.56)), vipLeatherMat), true, true);
  seatCushion.position.set(0, 0.49, 0);
  vipChairGroup.add(seatCushion);

  const backRest = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.54, 0.14)), vipLeatherMat), true, true);
  backRest.position.set(0, 0.78, -0.23);
  backRest.rotation.x = -0.14;
  vipChairGroup.add(backRest);

  const headRest = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.15, 0.11)), vipLeatherMat), true, true);
  headRest.position.set(0, 1.12, -0.28);
  vipChairGroup.add(headRest);

  for (const ax of [-0.32, 0.32]) {
    const armPad = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.06, 0.48)), walnutMat), true, true);
    armPad.position.set(ax, 0.68, -0.02);
    vipChairGroup.add(armPad);
    const armSupport = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.20, 10)), sharedBrassMat);
    armSupport.position.set(ax, 0.56, 0.10);
    vipChairGroup.add(armSupport);
  }
  const footRestBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.03, 0.12)), sharedBrassMat);
  footRestBar.position.set(0, 0.17, 0.38);
  vipChairGroup.add(footRestBar);
  root.add(vipChairGroup);

  // Dedicated VIP 3-Tier Tool Cart (X = -7.35, Z = -11.12)
  const vipCartGroup = new THREE.Group();
  vipCartGroup.position.set(-7.35, floorY, -11.12);

  for (const [cx, cz] of [
    [-0.18, -0.15],
    [0.18, -0.15],
    [-0.18, 0.15],
    [0.18, 0.15],
  ]) {
    const post = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.84, 8)), sharedBrassMat), true, true);
    post.position.set(cx, 0.44, cz);
    vipCartGroup.add(post);
  }
  for (const ty of [0.16, 0.48, 0.82]) {
    const tray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.025, 0.34)), walnutMat), true, true);
    tray.position.y = ty;
    vipCartGroup.add(tray);
  }
  const brushCup = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.032, 0.10, 12)), sharedDarkBronzeMat), true, true);
  brushCup.position.set(-0.10, 0.88, -0.04);
  vipCartGroup.add(brushCup);
  const mistBottle = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.032, 0.16, 12)), dryerTitaniumMat), true, true);
  mistBottle.position.set(0.10, 0.91, 0.05);
  vipCartGroup.add(mistBottle);
  root.add(vipCartGroup);

  colliders.push({ minX: -8.36, maxX: -6.44, minZ: -11.45, maxZ: -9.58 });

  // --- 3B. VIP Private In-Suite Shampoo Unit (個室専用シャンプー台, X = -4.95, Z = -10.65) ---
  const vipShampooGroup = new THREE.Group();
  vipShampooGroup.position.set(-4.95, floorY, -10.65);

  const ped = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.64, 0.50)), walnutMat), true, true);
  ped.position.set(0, 0.32, -0.74);
  vipShampooGroup.add(ped);

  const basinPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.0),
    new THREE.Vector2(0.28, 0.14),
    new THREE.Vector2(0.29, 0.24),
    new THREE.Vector2(0.25, 0.24),
    new THREE.Vector2(0.23, 0.07),
    new THREE.Vector2(0.0, 0.05),
  ];
  const vipBasin = addShadow(new THREE.Mesh(track(new THREE.LatheGeometry(basinPts, 24)), ceramicBasinMat), true, true);
  vipBasin.position.set(0, 0.64, -0.74);
  vipShampooGroup.add(vipBasin);

  const vipFaucet = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.015, 0.16, 10)), sharedBrassMat);
  vipFaucet.position.set(0.14, 0.92, -0.84);
  vipShampooGroup.add(vipFaucet);
  const neckGel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 12)), matteBlackMat);
  neckGel.rotation.z = Math.PI / 2;
  neckGel.position.set(0, 0.86, -0.49);
  vipShampooGroup.add(neckGel);

  // Reclining VIP Spa Bed
  const bedBase = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.36, 1.18)), walnutMat), true, true);
  bedBase.position.set(0, 0.18, 0.16);
  vipShampooGroup.add(bedBase);
  const bedMattress = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.16, 1.24)), vipLeatherMat), true, true);
  bedMattress.position.set(0, 0.44, 0.14);
  vipShampooGroup.add(bedMattress);
  const bedBlanket = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.74, 0.06, 0.56)), creamThrowMat), true, true);
  bedBlanket.position.set(0, 0.54, 0.44);
  vipShampooGroup.add(bedBlanket);
  root.add(vipShampooGroup);

  colliders.push({ minX: -5.45, maxX: -4.45, minZ: -11.82, maxZ: -9.85 });

  // --- 3C. VIP Guest Lounge Sofa, Walnut Coffee Table, Sakura Tea Pot, Wagashi & Magazines ---
  const vipLoungeGroup = new THREE.Group();
  vipLoungeGroup.position.set(-2.64, floorY, -10.58);

  const sofaBase = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.14, 1.46)), walnutMat), true, true);
  sofaBase.position.y = 0.14;
  vipLoungeGroup.add(sofaBase);
  const sofaSeat = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.22, 1.38)), creamBoucleMat), true, true);
  sofaSeat.position.set(-0.02, 0.32, 0);
  vipLoungeGroup.add(sofaSeat);
  const sofaBack = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.52, 1.42)), creamBoucleMat), true, true);
  sofaBack.position.set(0.25, 0.58, 0);
  vipLoungeGroup.add(sofaBack);
  for (const pz of [-0.66, 0.66]) {
    const arm = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.38, 0.14)), creamBoucleMat), true, true);
    arm.position.set(0, 0.44, pz);
    vipLoungeGroup.add(arm);
  }
  for (const [pz, mat] of [
    [-0.36, blushPillowMat],
    [0.36, blushPillowMat],
    [0.0, creamThrowMat],
  ] as const) {
    const cushion = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.26, 0.28)), mat), true, true);
    cushion.position.set(0.11, 0.54, pz);
    cushion.rotation.z = 0.18;
    vipLoungeGroup.add(cushion);
  }

  // Walnut Coffee Table (offset -0.82 along X -> world X = -3.46)
  const coffeeTop = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.36, 0.036, 28)), walnutMat), true, true);
  coffeeTop.position.set(-0.82, 0.43, 0);
  vipLoungeGroup.add(coffeeTop);
  const coffeeStem = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.14, 0.41, 16)), sharedDarkBronzeMat), true, true);
  coffeeStem.position.set(-0.82, 0.205, 0);
  vipLoungeGroup.add(coffeeStem);

  // Lacquer Tray + Sakura Herbal Teapot + 2 Cups
  const teaTray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.014, 0.32)), sharedDarkBronzeMat), true, true);
  teaTray.position.set(-0.82, 0.455, -0.06);
  vipLoungeGroup.add(teaTray);
  const teapotBody = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.056, 14, 12)), sakuraTeaMat), true, true);
  teapotBody.scale.set(1, 0.85, 1);
  teapotBody.position.set(-0.80, 0.51, -0.10);
  vipLoungeGroup.add(teapotBody);
  const teapotLid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.032, 0.018, 12)), walnutMat);
  teapotLid.position.set(-0.80, 0.562, -0.10);
  vipLoungeGroup.add(teapotLid);
  for (const cz of [-0.01, 0.06]) {
    const cup = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.019, 0.038, 12)), porcelainMat), true, true);
    cup.position.set(-0.86, 0.48, cz);
    vipLoungeGroup.add(cup);
  }

  // Wagashi Dessert Plate (和菓子點心盤)
  const wagashiPlate = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.06, 0.014, 18)), porcelainMat), true, true);
  wagashiPlate.position.set(-0.76, 0.46, 0.17);
  vipLoungeGroup.add(wagashiPlate);
  const sakuraMochi = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 10, 10)), blushPillowMat);
  sakuraMochi.scale.set(1.15, 0.72, 1.0);
  sakuraMochi.position.set(-0.77, 0.48, 0.15);
  vipLoungeGroup.add(sakuraMochi);
  const matchaSweet = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.028, 0.022, 0.028)),
    track(new THREE.MeshStandardMaterial({ color: '#69835b', roughness: 0.72 }))
  );
  matchaSweet.position.set(-0.74, 0.478, 0.19);
  vipLoungeGroup.add(matchaSweet);

  // Two Fashion Magazines on table
  const magTexA = track(createVipMagazineTexture('SAKURA STYLE', '銀座大人優雅剪護特輯', '#b7747f', anisotropy));
  const magTexB = track(createVipMagazineTexture('TOKYO HAIR', '自然柔順光澤護髮指南', '#596e62', anisotropy));
  const magGeo = track(new THREE.BoxGeometry(0.16, 0.012, 0.21));
  const magA = addShadow(
    new THREE.Mesh(magGeo, [
      porcelainMat,
      porcelainMat,
      track(new THREE.MeshStandardMaterial({ map: magTexA, roughness: 0.5 })),
      porcelainMat,
      porcelainMat,
      porcelainMat,
    ]),
    true,
    true
  );
  magA.position.set(-0.96, 0.454, 0.14);
  magA.rotation.y = 0.28;
  vipLoungeGroup.add(magA);

  const magB = addShadow(
    new THREE.Mesh(magGeo, [
      porcelainMat,
      porcelainMat,
      track(new THREE.MeshStandardMaterial({ map: magTexB, roughness: 0.5 })),
      porcelainMat,
      porcelainMat,
      porcelainMat,
    ]),
    true,
    true
  );
  magB.position.set(-0.97, 0.466, 0.12);
  magB.rotation.y = -0.15;
  vipLoungeGroup.add(magB);

  root.add(vipLoungeGroup);
  colliders.push({ minX: -3.88, maxX: -2.18, minZ: -11.35, maxZ: -9.75 });

  // --- 3D. Senior Master Stylist NPC (X = -6.08, Z = -9.42) ---
  const masterNpcGroup = new THREE.Group();
  masterNpcGroup.position.set(-6.08, floorY, -9.42);
  masterNpcGroup.rotation.y = 0.48;

  const skinMat = track(new THREE.MeshStandardMaterial({ color: '#ecccb6', roughness: 0.66 }));
  const jacketMat = track(new THREE.MeshStandardMaterial({ color: '#332d2b', roughness: 0.72 }));
  const innerShirtMat = track(new THREE.MeshStandardMaterial({ color: '#e6dfd5', roughness: 0.78 }));
  const masterHairMat = track(new THREE.MeshStandardMaterial({ color: '#2b1e19', roughness: 0.54 }));

  const legGeo = track(new THREE.CapsuleGeometry(0.056, 0.52, 6, 10));
  const legL = addShadow(new THREE.Mesh(legGeo, jacketMat), true, true);
  legL.position.set(-0.085, 0.38, 0);
  masterNpcGroup.add(legL);
  const legR = addShadow(new THREE.Mesh(legGeo, jacketMat), true, true);
  legR.position.set(0.085, 0.38, 0);
  masterNpcGroup.add(legR);

  const torsoInner = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.135, 0.145, 0.48, 16)), innerShirtMat), true, true);
  torsoInner.position.y = 1.02;
  masterNpcGroup.add(torsoInner);

  const masterCoat = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.155, 0.175, 0.54, 16)), jacketMat), true, true);
  masterCoat.position.set(0, 0.99, -0.015);
  masterCoat.scale.set(1.08, 1, 0.88);
  masterNpcGroup.add(masterCoat);

  const masterPin = new THREE.Mesh(track(new THREE.BoxGeometry(0.052, 0.022, 0.012)), sharedBrassMat);
  masterPin.position.set(0.085, 1.15, 0.142);
  masterNpcGroup.add(masterPin);

  const armGeo = track(new THREE.CapsuleGeometry(0.044, 0.36, 6, 10));
  const armL = addShadow(new THREE.Mesh(armGeo, jacketMat), true, true);
  armL.position.set(-0.20, 0.99, 0.08);
  armL.rotation.set(-0.46, 0, 0.14);
  masterNpcGroup.add(armL);
  const armR = addShadow(new THREE.Mesh(armGeo, jacketMat), true, true);
  armR.position.set(0.20, 0.99, 0.08);
  armR.rotation.set(-0.46, 0, -0.14);
  masterNpcGroup.add(armR);

  const masterHeadGroup = new THREE.Group();
  masterHeadGroup.position.y = 1.44;
  const masterHead = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.116, 18, 16)), skinMat), true, true);
  masterHeadGroup.add(masterHead);
  const masterHair = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.126, 18, 14)), masterHairMat), true, true);
  masterHair.position.set(0, 0.022, -0.018);
  masterHeadGroup.add(masterHair);
  const hairBun = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.062, 12, 12)), masterHairMat), true, true);
  hairBun.position.set(0, 0.06, -0.125);
  masterHeadGroup.add(hairBun);
  masterNpcGroup.add(masterHeadGroup);

  root.add(masterNpcGroup);
  colliders.push({ minX: -6.32, maxX: -5.82, minZ: -9.66, maxZ: -9.18 });

  // VIP Interactive Layer-1 Raycast Proxies
  const vipChairHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.6, 1.8, 1.8)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  vipChairHit.position.set(-6.85, floorY + 0.9, -10.15);
  vipChairHit.layers.enable(1);
  root.add(vipChairHit);
  interactives.push({ id: 'vip-suite', label: 'VIP 獨立包廂造型座', object: vipChairHit });

  const vipLoungeHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.7, 1.2, 1.7)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  vipLoungeHit.position.set(-3.05, floorY + 0.6, -10.58);
  vipLoungeHit.layers.enable(1);
  root.add(vipLoungeHit);
  interactives.push({ id: 'vip-suite', label: 'VIP 貴賓沙發茶點區', object: vipLoungeHit });

  // =========================================================================
  // 4. STYLIST PREP ROOM LIGHTING, LOCKERS, WORKBENCH, MANNEQUINS & DISPENSER
  // =========================================================================
  const prepCoveBar = new THREE.Mesh(track(new THREE.BoxGeometry(2.60, 0.045, 0.28)), walnutMat);
  prepCoveBar.position.set(1.90, ceilingY - 0.12, -10.05);
  root.add(prepCoveBar);
  const prepLedStrip = new THREE.Mesh(track(new THREE.BoxGeometry(2.50, 0.02, 0.16)), warmCoveMat);
  prepLedStrip.position.set(1.90, ceilingY - 0.14, -10.05);
  root.add(prepLedStrip);

  const prepLight = new THREE.PointLight('#ffdfb4', 0.78, 6.2, 1.7);
  prepLight.position.set(1.90, 3.22, -10.12);
  root.add(prepLight);
  rig.registerLight({ light: prepLight, dayIntensity: 0.78, duskIntensity: 1.15, nightIntensity: 1.55 });

  // --- 4A. Employee Two-Tone Lockers (X: +0.08..+1.94, Z = -11.55) ---
  const lockerGroup = new THREE.Group();
  lockerGroup.position.set(1.00, floorY, -11.56);

  const lockerStaff = [
    { code: '01', name: '佐藤' },
    { code: '02', name: '鈴木' },
    { code: '03', name: '高橋' },
  ];
  lockerStaff.forEach((st, idx) => {
    const lx = -0.60 + idx * 0.60;
    const body = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.57, 1.92, 0.48)), lockerSlateMat), true, true);
    body.position.set(lx, 0.96, 0);
    lockerGroup.add(body);

    const doorPanel = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.53, 1.84, 0.028)), sharedTimberMat), true, true);
    doorPanel.position.set(lx, 0.96, 0.245);
    lockerGroup.add(doorPanel);

    const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.14, 0.025)), sharedBrassMat);
    handle.position.set(lx + 0.19, 1.02, 0.27);
    lockerGroup.add(handle);

    // Ventilation louver slits
    for (let v = 0; v < 3; v++) {
      const vent = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.015, 0.01)), matteBlackMat);
      vent.position.set(lx, 1.70 - v * 0.04, 0.262);
      lockerGroup.add(vent);
    }

    // Nameplate
    const tagTex = track(createLockerNameplateTexture(st.code, st.name, anisotropy));
    const tagMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.22, 0.08)),
      track(new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.45 }))
    );
    tagMesh.position.set(lx, 1.46, 0.264);
    lockerGroup.add(tagMesh);
  });
  root.add(lockerGroup);
  cameraOccluders.push(lockerGroup);
  colliders.push({ minX: -0.02, maxX: 2.02, minZ: -11.86, maxZ: -11.24 });

  // --- 4B. Water Dispenser (飲水機, X = +2.42, Z = -11.55) ---
  const dispenserGroup = new THREE.Group();
  dispenserGroup.position.set(2.42, floorY, -11.55);

  const dispBody = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 1.04, 0.36)), lockerSlateMat), true, true);
  dispBody.position.y = 0.52;
  dispenserGroup.add(dispBody);

  const dispRecess = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.28, 0.06)), matteBlackMat);
  dispRecess.position.set(0, 0.78, 0.165);
  dispenserGroup.add(dispRecess);

  const jug = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 18)),
    track(new THREE.MeshPhysicalMaterial({ color: '#c4dfe6', roughness: 0.18, transparent: true, opacity: 0.65 }))
  );
  jug.position.y = 1.24;
  dispenserGroup.add(jug);

  const cupTube = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.036, 0.26, 12)), porcelainMat), true, true);
  cupTube.position.set(0.21, 0.84, 0.02);
  dispenserGroup.add(cupTube);
  root.add(dispenserGroup);
  colliders.push({ minX: 2.18, maxX: 2.66, minZ: -11.82, maxZ: -11.28 });

  // --- 4C. Staff Rest Bench (小憩長椅, X = +3.42, Z = -11.45) ---
  const benchGroup = new THREE.Group();
  benchGroup.position.set(3.42, floorY, -11.45);

  const benchFrame = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.06, 0.44)), walnutMat), true, true);
  benchFrame.position.y = 0.36;
  benchGroup.add(benchFrame);
  for (const bx of [-0.50, 0.50]) {
    for (const bz of [-0.17, 0.17]) {
      const bLeg = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.018, 0.36, 10)), walnutMat), true, true);
      bLeg.position.set(bx, 0.18, bz);
      benchGroup.add(bLeg);
    }
  }
  const benchPad = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.09, 0.42)), charcoalFabricMat), true, true);
  benchPad.position.y = 0.43;
  benchGroup.add(benchPad);
  const benchPillow = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.20, 0.12)), blushPillowMat), true, true);
  benchPillow.position.set(0.36, 0.56, -0.10);
  benchPillow.rotation.x = 0.24;
  benchGroup.add(benchPillow);
  root.add(benchGroup);
  colliders.push({ minX: 2.80, maxX: 4.04, minZ: -11.78, maxZ: -11.16 });

  // --- 4D. Grooming Mirror & Hair Dryer Rack (整裝鏡與吹風機架, X = +3.96, Z = -9.95, facing -X) ---
  const groomGroup = new THREE.Group();
  groomGroup.position.set(4.02, floorY, -9.95);

  const gFrame = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 1.56, 0.72)), walnutMat), true, true);
  gFrame.position.set(0, 1.38, 0);
  groomGroup.add(gFrame);
  const gMirror = new THREE.Mesh(track(new THREE.PlaneGeometry(0.62, 1.44)), mirrorGlassMat);
  gMirror.rotation.y = -Math.PI / 2;
  gMirror.position.set(-0.025, 1.38, 0);
  groomGroup.add(gMirror);

  const gShelf = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.04, 0.88)), walnutMat), true, true);
  gShelf.position.set(-0.14, 0.76, 0);
  groomGroup.add(gShelf);

  // Two matte hair dryers hanging on brass U-hooks
  for (const dz of [-0.26, 0.26]) {
    const hook = new THREE.Mesh(track(new THREE.TorusGeometry(0.032, 0.006, 8, 16, Math.PI)), sharedBrassMat);
    hook.rotation.x = Math.PI / 2;
    hook.position.set(-0.27, 0.76, dz);
    groomGroup.add(hook);

    const dBody = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.032, 0.14, 12)), matteBlackMat), true, true);
    dBody.rotation.z = Math.PI / 2;
    dBody.position.set(-0.26, 0.76, dz);
    groomGroup.add(dBody);
    const dHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.013, 0.013, 0.12, 10)), matteBlackMat);
    dHandle.position.set(-0.26, 0.68, dz);
    groomGroup.add(dHandle);
  }
  root.add(groomGroup);
  colliders.push({ minX: 3.68, maxX: 4.14, minZ: -10.55, maxZ: -9.35 });

  // --- 4E. Technical Study Workbench + 2 Practice Mannequin Heads + Design Sketchbook (X = +1.85, Z = -8.76) ---
  const benchDeskGroup = new THREE.Group();
  benchDeskGroup.position.set(1.85, floorY, -8.76);

  const deskTop = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.88, 0.045, 0.64)), walnutMat), true, true);
  deskTop.position.y = 0.78;
  benchDeskGroup.add(deskTop);

  for (const [dx, dz] of [
    [-0.86, -0.26],
    [0.86, -0.26],
    [-0.86, 0.26],
    [0.86, 0.26],
  ]) {
    const dLeg = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.76, 0.045)), matteBlackMat), true, true);
    dLeg.position.set(dx, 0.38, dz);
    benchDeskGroup.add(dLeg);
  }

  // Two tucked work stools (at Z_local = -0.44 -> world Z = -9.20)
  for (const sx of [-0.46, 0.46]) {
    const sBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 0.03, 16)), matteBlackMat);
    sBase.position.set(sx, 0.015, -0.42);
    benchDeskGroup.add(sBase);
    const sPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 10)), stainlessMat);
    sPost.position.set(sx, 0.24, -0.42);
    benchDeskGroup.add(sPost);
    const sPad = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 18)), charcoalFabricMat), true, true);
    sPad.position.set(sx, 0.48, -0.42);
    benchDeskGroup.add(sPad);
  }

  // Practice Mannequin Heads (假人頭練習模型) on chrome desk clamps
  const buildMannequinHead = (mx: number, hairHex: string, hasBun: boolean) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(mx, 0.80, 0.04);

    const clamp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.045, 0.03, 12)), stainlessMat);
    clamp.position.y = 0.015;
    mGroup.add(clamp);
    const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 10)), stainlessMat);
    rod.position.y = 0.095;
    mGroup.add(rod);
    const neck = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.058, 0.11, 14)), skinMat), true, true);
    neck.position.y = 0.21;
    mGroup.add(neck);
    const head = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.105, 16, 14)), skinMat), true, true);
    head.scale.set(0.92, 1.08, 0.96);
    head.position.y = 0.34;
    mGroup.add(head);

    const hMat = track(new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.56 }));
    const hairCap = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.114, 16, 12)), hMat), true, true);
    hairCap.position.set(0, 0.365, 0.012);
    mGroup.add(hairCap);
    const hairDrop = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.125, 0.16, 14)), hMat), true, true);
    hairDrop.position.set(0, 0.28, 0.02);
    mGroup.add(hairDrop);
    if (hasBun) {
      const practiceBun = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 12, 10)), hMat), true, true);
      practiceBun.position.set(0, 0.42, 0.10);
      mGroup.add(practiceBun);
    }

    return mGroup;
  };

  benchDeskGroup.add(buildMannequinHead(-0.56, '#5c3b28', false));
  benchDeskGroup.add(buildMannequinHead(0.56, '#7a5841', true));

  // Open Design Sketchbook (造型設計筆記) in center of desk
  const notebookTex = track(createDesignNotebookTexture(anisotropy));
  const notebookMat = track(new THREE.MeshStandardMaterial({ map: notebookTex, roughness: 0.72 }));
  const notebook = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.018, 0.30)), [
      porcelainMat,
      porcelainMat,
      notebookMat,
      porcelainMat,
      porcelainMat,
      porcelainMat,
    ]),
    true,
    true
  );
  notebook.position.set(0.0, 0.812, -0.02);
  notebook.rotation.y = Math.PI; // Readable from south (-Z) where user stands
  benchDeskGroup.add(notebook);

  const pen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 8)), sharedBrassMat);
  pen.rotation.z = Math.PI / 2;
  pen.rotation.y = 0.35;
  pen.position.set(0.25, 0.812, -0.08);
  benchDeskGroup.add(pen);

  // Supply Prep Tray on desk corner
  const prepTray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.018, 0.20)), marbleTrayMat), true, true);
  prepTray.position.set(-0.25, 0.812, -0.08);
  benchDeskGroup.add(prepTray);
  const stackTowel = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.045, 0.14)), creamThrowMat), true, true);
  stackTowel.position.set(-0.25, 0.842, -0.08);
  benchDeskGroup.add(stackTowel);

  root.add(benchDeskGroup);
  colliders.push({ minX: 0.86, maxX: 2.84, minZ: -9.38, maxZ: -8.38 });

  // Prep Room Layer-1 Raycast Proxies
  const prepDeskHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.95, 1.35, 0.85)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  prepDeskHit.position.set(1.85, floorY + 0.68, -8.82);
  prepDeskHit.layers.enable(1);
  root.add(prepDeskHit);
  interactives.push({ id: 'prep-room', label: '技術研習工作桌', object: prepDeskHit });

  const prepLockerHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.95, 1.95, 0.62)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  prepLockerHit.position.set(1.00, floorY + 0.98, -11.55);
  prepLockerHit.layers.enable(1);
  root.add(prepLockerHit);
  interactives.push({ id: 'prep-room', label: '員工更衣置物櫃', object: prepLockerHit });

  const vipPositions: THREE.Vector3[] = [
    new THREE.Vector3(-4.55, floorY, -9.25),
    new THREE.Vector3(-6.10, floorY, -9.85),
    new THREE.Vector3(-4.30, floorY, -8.35),
  ];

  const prepPositions: THREE.Vector3[] = [
    new THREE.Vector3(1.65, floorY, -10.05),
    new THREE.Vector3(0.45, floorY, -9.85),
    new THREE.Vector3(2.95, floorY, -10.25),
  ];

  function update(elapsed: number) {
    masterHeadGroup.rotation.y = Math.sin(elapsed * 0.58) * 0.11;
    masterHeadGroup.rotation.x = Math.sin(elapsed * 1.18) * 0.03;
    masterNpcGroup.position.y = floorY + Math.sin(elapsed * 1.85) * 0.004;
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    vipPositions,
    prepPositions,
    update,
    dispose,
  };
}
