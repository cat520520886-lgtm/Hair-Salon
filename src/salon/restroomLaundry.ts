import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import {
  createContactShadowTexture,
  createCottonTowelTextures,
  createDarkQuartzTextures,
  createDarkSlateTileTextures,
  createDetergentBottleLabelTexture,
  createDigitalDisplayReadoutTexture,
  createFrostedGlassTexture,
  createLaundryPlaqueTexture,
  createRestroomPlaqueTexture,
  createWalnutGrainTextures,
} from './textures';
import { ColliderBox, InteractiveTarget } from './types';

export interface RestroomLaundryResult {
  laundryPositions: THREE.Vector3[];
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildRestroomLaundry(
  rig: EnvironmentRig,
  colliders: ColliderBox[],
  cameraOccluders: THREE.Object3D[],
  interactives: InteractiveTarget[],
  sharedTimberMat: THREE.MeshStandardMaterial,
  sharedDarkBronzeMat: THREE.MeshStandardMaterial,
  sharedBrassMat: THREE.MeshStandardMaterial,
  sharedWallMat: THREE.MeshStandardMaterial
): RestroomLaundryResult {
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

  // --- Shared Block 8 PBR Materials ---
  const slateTex = trackPBR(createDarkSlateTileTextures(anisotropy, 3, 3));
  const walnutTex = trackPBR(createWalnutGrainTextures(anisotropy, 1, 1));
  const quartzTex = trackPBR(createDarkQuartzTextures(anisotropy, 1, 1));
  const frostedTex = track(createFrostedGlassTexture(anisotropy));
  const contactTex = track(createContactShadowTexture());

  const creamTowelTex = trackPBR(createCottonTowelTextures([224, 215, 202], anisotropy));
  const grayTowelTex = trackPBR(createCottonTowelTextures([164, 168, 173], anisotropy));
  const brownTowelTex = trackPBR(createCottonTowelTextures([82, 62, 48], anisotropy));

  const slateFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: slateTex.map,
      roughnessMap: slateTex.roughnessMap,
      bumpMap: slateTex.bumpMap,
      bumpScale: 0.016,
      roughness: 0.78,
      metalness: 0.04,
    })
  );

  const walnutMat = track(
    new THREE.MeshStandardMaterial({
      map: walnutTex.map,
      roughnessMap: walnutTex.roughnessMap,
      bumpMap: walnutTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.48,
      metalness: 0.04,
    })
  );

  const quartzCounterMat = track(
    new THREE.MeshStandardMaterial({
      map: quartzTex.map,
      roughnessMap: quartzTex.roughnessMap,
      bumpMap: quartzTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.36,
      metalness: 0.06,
    })
  );

  const creamTowelMat = track(
    new THREE.MeshStandardMaterial({
      map: creamTowelTex.map,
      roughnessMap: creamTowelTex.roughnessMap,
      bumpMap: creamTowelTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.90,
      metalness: 0.0,
    })
  );

  const grayTowelMat = track(
    new THREE.MeshStandardMaterial({
      map: grayTowelTex.map,
      roughnessMap: grayTowelTex.roughnessMap,
      bumpMap: grayTowelTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.90,
      metalness: 0.0,
    })
  );

  const brownTowelMat = track(
    new THREE.MeshStandardMaterial({
      map: brownTowelTex.map,
      roughnessMap: brownTowelTex.roughnessMap,
      bumpMap: brownTowelTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.90,
      metalness: 0.0,
    })
  );

  const frostedGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      map: frostedTex,
      color: '#cfd5d8',
      roughness: 0.48,
      metalness: 0.02,
      transmission: 0.30,
      transparent: true,
      opacity: 0.88,
    })
  );

  const ceramicMat = track(new THREE.MeshStandardMaterial({ color: '#e6dfd4', roughness: 0.22, metalness: 0.04 }));
  const stainlessMat = track(new THREE.MeshStandardMaterial({ color: '#b5bbc0', roughness: 0.28, metalness: 0.84 }));
  const applianceBodyMat = track(new THREE.MeshStandardMaterial({ color: '#c4c0b8', roughness: 0.34, metalness: 0.22 }));
  const tintedDrumMat = track(new THREE.MeshStandardMaterial({ color: '#1b1f24', roughness: 0.14, metalness: 0.35 }));
  const matteBlackMat = track(new THREE.MeshStandardMaterial({ color: '#222427', roughness: 0.56, metalness: 0.22 }));
  const rattanMat = track(new THREE.MeshStandardMaterial({ color: '#8f6942', roughness: 0.82, metalness: 0.02 }));
  const mirrorGlassMat = track(new THREE.MeshStandardMaterial({ color: '#d8dde2', roughness: 0.06, metalness: 0.94 }));
  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.34, depthWrite: false })
  );

  const addContactDisc = (x: number, z: number, sx: number, sz: number) => {
    const disc = new THREE.Mesh(track(new THREE.PlaneGeometry(sx, sz)), contactShadowMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x, floorY + 0.008, z);
    root.add(disc);
  };

  // =========================================================================
  // 1. ZONE 8 FLOORING, NORTH ENTRY PARTITION, SIGNAGE & INTERNAL ARCHWAY
  // =========================================================================
  const block8Floor = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(4.15, 0.012, 3.58)), slateFloorMat),
    false,
    true
  );
  block8Floor.position.set(6.30, floorY + 0.006, -10.08);
  root.add(block8Floor);

  const wallH = ceilingY - floorY;

  // North partition along Z = -8.30 with doorway opening at X: +4.46 .. +5.80 (width 1.34m)
  const northLeftWall = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.32, wallH, 0.18)), sharedWallMat), true, true);
  northLeftWall.position.set(4.30, floorY + wallH / 2, -8.30);
  root.add(northLeftWall);
  cameraOccluders.push(northLeftWall);
  colliders.push({ minX: 4.14, maxX: 4.46, minZ: -8.42, maxZ: -8.18 });

  const northRightWall = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(2.60, wallH, 0.18)), sharedWallMat), true, true);
  northRightWall.position.set(7.10, floorY + wallH / 2, -8.30);
  root.add(northRightWall);
  cameraOccluders.push(northRightWall);
  colliders.push({ minX: 5.80, maxX: 8.40, minZ: -8.42, maxZ: -8.18 });

  const northLintel = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 1.33, 0.18)), sharedWallMat), true, true);
  northLintel.position.set(5.13, floorY + 2.52 + 0.665, -8.30);
  root.add(northLintel);
  cameraOccluders.push(northLintel);

  // Walnut portal casing around Block 8 doorway
  const portalHeader = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 0.08, 0.22)), walnutMat), true, true);
  portalHeader.position.set(5.13, floorY + 2.48, -8.30);
  root.add(portalHeader);
  for (const px of [4.45, 5.81]) {
    const jamb = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 2.50, 0.22)), walnutMat), true, true);
    jamb.position.set(px, floorY + 1.25, -8.30);
    root.add(jamb);
  }

  // Exterior Restroom Sign Plaque facing +Z toward Shampoo Lounge aisle
  const restroomPlaqueTex = track(createRestroomPlaqueTexture(anisotropy));
  const plaqueBack = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.64, 0.29, 0.025)), walnutMat), true, true);
  plaqueBack.position.set(6.32, floorY + 1.72, -8.19);
  root.add(plaqueBack);
  const plaqueFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.60, 0.25)),
    track(new THREE.MeshStandardMaterial({ map: restroomPlaqueTex, roughness: 0.42 }))
  );
  plaqueFace.position.set(6.32, floorY + 1.72, -8.175);
  root.add(plaqueFace);

  // Warm Entrance Sconce beside Plaque
  const entrySconce = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.075, 0.16, 14)), sharedDarkBronzeMat);
  entrySconce.position.set(5.96, floorY + 2.08, -8.15);
  root.add(entrySconce);
  const entryBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffe5be',
      emissive: new THREE.Color('#ffbe70'),
      emissiveIntensity: 0.22,
      roughness: 0.30,
    })
  );
  rig.registerEmissive({ material: entryBulbMat, dayIntensity: 0.18, duskIntensity: 0.48, nightIntensity: 0.72 });
  const entryBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.04, 10, 10)), entryBulbMat);
  entryBulb.position.set(5.96, floorY + 1.98, -8.15);
  root.add(entryBulb);

  // Internal Dividing Wall between Restroom (X < 6.25) and Back Towel Laundry Room (X > 6.25)
  // Wall runs Z: -11.86 .. -9.70, leaving wide 1.40m open archway at Z: -9.70 .. -8.30
  const dividerWall = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.16, wallH, 2.16)), sharedWallMat), true, true);
  dividerWall.position.set(6.25, floorY + wallH / 2, -10.78);
  root.add(dividerWall);
  cameraOccluders.push(dividerWall);
  colliders.push({ minX: 6.16, maxX: 6.34, minZ: -11.86, maxZ: -9.70 });

  const dividerLintel = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.33, 1.40)), sharedWallMat), true, true);
  dividerLintel.position.set(6.25, floorY + 2.52 + 0.665, -9.00);
  root.add(dividerLintel);
  cameraOccluders.push(dividerLintel);

  const archBeam = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.20, 0.08, 1.42)), walnutMat), true, true);
  archBeam.position.set(6.25, floorY + 2.48, -9.00);
  root.add(archBeam);

  // Laundry Plaque on internal divider facing -X
  const laundryPlaqueTex = track(createLaundryPlaqueTexture(anisotropy));
  const laundryPlaque = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.62, 0.24)),
    track(new THREE.MeshStandardMaterial({ map: laundryPlaqueTex, roughness: 0.44 }))
  );
  laundryPlaque.rotation.y = -Math.PI / 2;
  laundryPlaque.position.set(6.165, floorY + 1.72, -10.05);
  root.add(laundryPlaque);

  // =========================================================================
  // 2. CUSTOMER RESTROOM (X: +4.25 .. +6.25) — VANITY, MIRROR, SCONCE & WC STALL
  // =========================================================================
  const restroomLight = new THREE.PointLight('#ffdfb8', 0.85, 6.2, 1.7);
  restroomLight.position.set(5.25, 3.22, -9.55);
  root.add(restroomLight);
  rig.registerLight({ light: restroomLight, dayIntensity: 0.78, duskIntensity: 1.15, nightIntensity: 1.55 });

  // Vanity Counter against west wall (X = +4.55, Z = -9.85, facing +X)
  const vanityGroup = new THREE.Group();
  vanityGroup.position.set(4.55, floorY, -9.85);

  const vanityCab = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.78, 1.24)), walnutMat), true, true);
  vanityCab.position.y = 0.39;
  vanityGroup.add(vanityCab);

  const vanityTop = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.045, 1.28)), quartzCounterMat), true, true);
  vanityTop.position.y = 0.802;
  vanityGroup.add(vanityTop);

  // Ceramic Vessel Sink Basin (LatheGeometry)
  const sinkPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.22, 0.06),
    new THREE.Vector2(0.23, 0.14),
    new THREE.Vector2(0.20, 0.14),
    new THREE.Vector2(0.18, 0.03),
    new THREE.Vector2(0.0, 0.02),
  ];
  const vesselSink = addShadow(new THREE.Mesh(track(new THREE.LatheGeometry(sinkPts, 24)), ceramicMat), true, true);
  vesselSink.position.set(0.02, 0.825, 0);
  vanityGroup.add(vesselSink);

  // Brass Automatic Sensor Faucet
  const faucetPipe = new THREE.Mesh(track(new THREE.CylinderGeometry(0.013, 0.015, 0.20, 12)), sharedBrassMat);
  faucetPipe.position.set(-0.20, 0.92, 0);
  vanityGroup.add(faucetPipe);
  const faucetSpout = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.018, 0.022)), sharedBrassMat);
  faucetSpout.position.set(-0.14, 1.01, 0);
  vanityGroup.add(faucetSpout);

  // Auto-Sensor Hand Soap Dispenser & Hand Cream Bottle
  const soapBody = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.040, 0.16, 14)), matteBlackMat), true, true);
  soapBody.position.set(-0.08, 0.90, -0.34);
  vanityGroup.add(soapBody);
  const soapNozzle = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.014, 0.018)), sharedBrassMat);
  soapNozzle.position.set(-0.04, 0.97, -0.34);
  vanityGroup.add(soapNozzle);

  const creamBottle = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.032, 0.13, 14)), ceramicMat), true, true);
  creamBottle.position.set(-0.06, 0.89, 0.34);
  vanityGroup.add(creamBottle);

  // Reed Diffuser (香氛擴香瓶)
  const diffuserBottle = addShadow(
    new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.032, 0.038, 0.11, 14)),
      track(new THREE.MeshPhysicalMaterial({ color: '#7a5236', roughness: 0.22, transmission: 0.35, transparent: true, opacity: 0.88 }))
    ),
    true,
    true
  );
  diffuserBottle.position.set(-0.12, 0.88, 0.48);
  vanityGroup.add(diffuserBottle);
  for (let r = 0; r < 4; r++) {
    const reed = new THREE.Mesh(track(new THREE.CylinderGeometry(0.003, 0.003, 0.18, 6)), rattanMat);
    reed.position.set(-0.12 + (r - 1.5) * 0.009, 0.99, 0.48);
    reed.rotation.z = (r - 1.5) * 0.12;
    vanityGroup.add(reed);
  }

  // Backlit Round Vanity Mirror on west wall (X_local = -0.295 -> world X = 4.255)
  const mirrorHaloMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffe8c6',
      emissive: new THREE.Color('#ffca88'),
      emissiveIntensity: 0.34,
      roughness: 0.35,
    })
  );
  rig.registerEmissive({ material: mirrorHaloMat, dayIntensity: 0.22, duskIntensity: 0.40, nightIntensity: 0.56 });

  const mirrorBackGlow = new THREE.Mesh(track(new THREE.CylinderGeometry(0.41, 0.41, 0.018, 32)), mirrorHaloMat);
  mirrorBackGlow.rotation.z = Math.PI / 2;
  mirrorBackGlow.position.set(-0.29, 1.52, 0);
  vanityGroup.add(mirrorBackGlow);

  const mirrorTrim = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.39, 0.39, 0.025, 32)), sharedBrassMat), true, true);
  mirrorTrim.rotation.z = Math.PI / 2;
  mirrorTrim.position.set(-0.275, 1.52, 0);
  vanityGroup.add(mirrorTrim);

  const vanityMirror = new THREE.Mesh(track(new THREE.CircleGeometry(0.37, 32)), mirrorGlassMat);
  vanityMirror.rotation.y = Math.PI / 2;
  vanityMirror.position.set(-0.26, 1.52, 0);
  vanityGroup.add(vanityMirror);

  // Wall Paper Towel Dispenser & Vanity Sconce
  const towelDisp = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.30, 0.24)), matteBlackMat), true, true);
  towelDisp.position.set(-0.22, 1.38, -0.52);
  vanityGroup.add(towelDisp);

  const wallSconceShade = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 16)), entryBulbMat);
  wallSconceShade.position.set(-0.22, 1.62, 0.52);
  vanityGroup.add(wallSconceShade);

  const steelBin = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.095, 0.34, 18)), stainlessMat), true, true);
  steelBin.position.set(0.04, 0.17, -0.74);
  vanityGroup.add(steelBin);

  root.add(vanityGroup);
  addContactDisc(4.62, -9.85, 0.85, 1.48);
  colliders.push({ minX: 4.24, maxX: 4.94, minZ: -10.58, maxZ: -9.12 });

  // Private WC Stall Partition + Stall Door (Z = -10.72, X: +4.25 .. +6.16)
  const wcWallLeft = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 2.25, 0.10)), walnutMat), true, true);
  wcWallLeft.position.set(4.67, floorY + 1.125, -10.72);
  root.add(wcWallLeft);
  cameraOccluders.push(wcWallLeft);

  const wcFrostedTransom = new THREE.Mesh(track(new THREE.BoxGeometry(1.90, 0.42, 0.04)), frostedGlassMat);
  wcFrostedTransom.position.set(5.20, floorY + 2.46, -10.72);
  root.add(wcFrostedTransom);

  const wcWallRight = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.30, 2.25, 0.10)), walnutMat), true, true);
  wcWallRight.position.set(6.02, floorY + 1.125, -10.72);
  root.add(wcWallRight);

  const wcDoor = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 2.20, 0.055)), sharedTimberMat), true, true);
  wcDoor.position.set(5.48, floorY + 1.10, -10.72);
  wcDoor.rotation.y = -0.14;
  root.add(wcDoor);
  const wcDoorHandle = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.025, 0.08)), sharedBrassMat);
  wcDoorHandle.position.set(5.18, floorY + 1.06, -10.67);
  root.add(wcDoorHandle);

  // Sleek Ceramic Toilet inside WC Stall (visible above/below transom edge)
  const toiletBase = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.15, 0.40, 18)), ceramicMat), true, true);
  toiletBase.position.set(5.20, floorY + 0.20, -11.35);
  root.add(toiletBase);
  const toiletTank = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.46, 0.18)), ceramicMat), true, true);
  toiletTank.position.set(5.20, floorY + 0.56, -11.65);
  root.add(toiletTank);

  colliders.push({ minX: 4.24, maxX: 6.18, minZ: -11.86, maxZ: -10.64 });

  // =========================================================================
  // 3. BACK TOWEL LAUNDRY ROOM (X: +6.34 .. +8.36) — WASHERS, SINK, FOLDING BENCH
  // =========================================================================
  const laundryLight = new THREE.PointLight('#ffebd2', 0.92, 6.8, 1.7);
  laundryLight.position.set(7.28, 3.25, -10.12);
  root.add(laundryLight);
  rig.registerLight({ light: laundryLight, dayIntensity: 0.85, duskIntensity: 1.25, nightIntensity: 1.65 });

  // --- 3A. Stainless Utility Sink + Front-Loading Washer & Dryer Bank (Z = -11.42) ---
  const laundryBankGroup = new THREE.Group();
  laundryBankGroup.position.set(7.32, floorY, -11.44);

  // Continuous Solid Timber Countertop above sink & machines
  const bankTop = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.94, 0.045, 0.66)), sharedTimberMat), true, true);
  bankTop.position.set(0, 0.88, 0);
  laundryBankGroup.add(bankTop);

  // Stainless Utility Sink Unit (leftmost at X_local = -0.68 -> world X = 6.64)
  const sinkCab = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.86, 0.62)), stainlessMat), true, true);
  sinkCab.position.set(-0.68, 0.43, 0);
  laundryBankGroup.add(sinkCab);
  const sinkBowlRim = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.03, 0.44)), stainlessMat), true, true);
  sinkBowlRim.position.set(-0.68, 0.91, 0.02);
  laundryBankGroup.add(sinkBowlRim);
  const sinkWater = new THREE.Mesh(track(new THREE.PlaneGeometry(0.40, 0.38)), tintedDrumMat);
  sinkWater.rotation.x = -Math.PI / 2;
  sinkWater.position.set(-0.68, 0.927, 0.02);
  laundryBankGroup.add(sinkWater);

  const utilityNeck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.015, 0.28, 10)), stainlessMat);
  utilityNeck.position.set(-0.68, 1.04, -0.22);
  laundryBankGroup.add(utilityNeck);
  const utilitySpout = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.02, 0.16)), stainlessMat);
  utilitySpout.position.set(-0.68, 1.18, -0.15);
  laundryBankGroup.add(utilitySpout);

  // Paired Washer (X_local = -0.02 -> world X = 7.30) & Dryer (X_local = +0.64 -> world X = 7.96)
  const buildDrumUnit = (ux: number, title: string, value: string, subtitle: string, towelMat: THREE.MeshStandardMaterial) => {
    const unit = new THREE.Group();
    unit.position.set(ux, 0, 0);

    const chassis = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.60, 0.85, 0.62)), applianceBodyMat), true, true);
    chassis.position.y = 0.425;
    unit.add(chassis);

    // Chrome Door Ring + Tinted Drum Window + Rolled Towels inside
    const drumRing = addShadow(new THREE.Mesh(track(new THREE.TorusGeometry(0.19, 0.024, 12, 28)), stainlessMat), true, true);
    drumRing.position.set(0, 0.42, 0.315);
    unit.add(drumRing);

    const drumGlass = new THREE.Mesh(track(new THREE.CircleGeometry(0.18, 24)), tintedDrumMat);
    drumGlass.position.set(0, 0.42, 0.312);
    unit.add(drumGlass);

    // Visible tumbled cotton towel arc inside glass
    const innerTowel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 14)), towelMat);
    innerTowel.rotation.x = Math.PI / 2;
    innerTowel.position.set(-0.03, 0.36, 0.28);
    unit.add(innerTowel);

    // Digital Display Panel on top fascia
    const dispTex = track(createDigitalDisplayReadoutTexture(title, value, subtitle, '#8fd0d6', anisotropy));
    const dispMat = track(
      new THREE.MeshStandardMaterial({
        map: dispTex,
        emissiveMap: dispTex,
        emissive: new THREE.Color('#9ed6dc'),
        emissiveIntensity: 0.32,
        roughness: 0.28,
      })
    );
    const dispFace = new THREE.Mesh(track(new THREE.PlaneGeometry(0.24, 0.11)), dispMat);
    dispFace.position.set(0.12, 0.74, 0.314);
    unit.add(dispFace);

    const soapDrawer = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.09, 0.015)), matteBlackMat);
    soapDrawer.position.set(-0.16, 0.74, 0.312);
    unit.add(soapDrawer);

    return unit;
  };

  laundryBankGroup.add(buildDrumUnit(-0.02, 'STEAM WASHER', '60°C', '抗菌毛巾洗淨中', creamTowelMat));
  laundryBankGroup.add(buildDrumUnit(0.64, 'HEAT DRYER', '12:40', '蓬鬆烘乾準備中', grayTowelMat));

  // Folded Spare Towels neatly stacked atop the Washer/Dryer Countertop
  for (let i = 0; i < 3; i++) {
    const stack = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.06, 0.28)), i === 1 ? grayTowelMat : creamTowelMat),
      true,
      true
    );
    stack.position.set(0.56, 0.935 + i * 0.062, 0.02);
    laundryBankGroup.add(stack);
  }

  root.add(laundryBankGroup);
  colliders.push({ minX: 6.34, maxX: 8.36, minZ: -11.86, maxZ: -11.00 });

  // --- 3B. Towel Folding Workbench + Rolled Cotton Towels + Rattan Hamper (East Wall X = +7.98) ---
  const benchGroup = new THREE.Group();
  benchGroup.position.set(7.98, floorY, -9.68);

  const tableTop = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.045, 1.34)), sharedTimberMat), true, true);
  tableTop.position.y = 0.84;
  benchGroup.add(tableTop);

  const lowerShelf = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.03, 1.24)), walnutMat), true, true);
  lowerShelf.position.y = 0.24;
  benchGroup.add(lowerShelf);

  for (const lx of [-0.26, 0.26]) {
    for (const lz of [-0.60, 0.60]) {
      const leg = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.84, 0.045)), matteBlackMat), true, true);
      leg.position.set(lx, 0.42, lz);
      benchGroup.add(leg);
    }
  }

  // Pyramid of Rolled Cotton Towels (Cream-White, Light-Gray, Dark-Brown) on Tabletop (y = 0.862)
  const rollGeo = track(new THREE.CylinderGeometry(0.046, 0.046, 0.26, 16));
  const towelMats = [creamTowelMat, grayTowelMat, brownTowelMat];

  const addTowelPyramid = (pz: number, mat: THREE.MeshStandardMaterial) => {
    const offsets: Array<[number, number]> = [
      [-0.10, 0.046],
      [0.0, 0.046],
      [0.10, 0.046],
      [-0.05, 0.126],
      [0.05, 0.126],
      [0.0, 0.205],
    ];
    offsets.forEach(([ox, oy]) => {
      const roll = addShadow(new THREE.Mesh(rollGeo, mat), true, true);
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0.04, 0.862 + oy, pz + ox);
      benchGroup.add(roll);
    });
  };

  addTowelPyramid(-0.42, towelMats[0]);
  addTowelPyramid(0.0, towelMats[1]);
  addTowelPyramid(0.42, towelMats[2]);

  // Extra flat-folded towels on lower shelf
  for (let s = 0; s < 2; s++) {
    const spare = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.09, 0.34)), s === 0 ? creamTowelMat : brownTowelMat), true, true);
    spare.position.set(0, 0.30, -0.26 + s * 0.52);
    benchGroup.add(spare);
  }

  // Wall Detergent & Fabric Softener Shelf above Folding Workbench (X_local = +0.20 -> world X = 8.18)
  const wallShelf = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.032, 1.18)), walnutMat), true, true);
  wallShelf.position.set(0.22, 1.62, 0);
  benchGroup.add(wallShelf);

  const detLabelTex = track(createDetergentBottleLabelTexture('detergent', anisotropy));
  const softLabelTex = track(createDetergentBottleLabelTexture('softener', anisotropy));
  const bottleGeo = track(new THREE.CylinderGeometry(0.045, 0.050, 0.22, 16));
  const bottleLabelGeo = track(new THREE.CylinderGeometry(0.051, 0.051, 0.12, 16, 1, true));

  const shelfBottles: Array<[number, 'detergent' | 'softener', string]> = [
    [-0.38, 'detergent', '#597480'],
    [-0.22, 'detergent', '#597480'],
    [0.04, 'softener', '#9b7980'],
    [0.20, 'softener', '#9b7980'],
  ];
  shelfBottles.forEach(([bz, kind, bodyHex]) => {
    const bMesh = addShadow(
      new THREE.Mesh(bottleGeo, track(new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.36 }))),
      true,
      true
    );
    bMesh.position.set(0.20, 1.745, bz);
    benchGroup.add(bMesh);

    const lblMesh = new THREE.Mesh(
      bottleLabelGeo,
      track(new THREE.MeshStandardMaterial({ map: kind === 'detergent' ? detLabelTex : softLabelTex, roughness: 0.50 }))
    );
    lblMesh.rotation.y = -Math.PI / 2;
    lblMesh.position.set(0.20, 1.74, bz);
    benchGroup.add(lblMesh);

    const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.024, 0.032, 12)), ceramicMat);
    cap.position.set(0.20, 1.87, bz);
    benchGroup.add(cap);
  });

  // Rattan Used-Towel Laundry Hamper beside bench (Z = -8.72)
  const hamperGroup = new THREE.Group();
  hamperGroup.position.set(0.04, 0, 0.94);

  const hamperBody = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.18, 0.56, 20)), rattanMat), true, true);
  hamperBody.position.y = 0.28;
  hamperGroup.add(hamperBody);
  const hamperRim = addShadow(new THREE.Mesh(track(new THREE.TorusGeometry(0.22, 0.018, 8, 22)), walnutMat), true, true);
  hamperRim.rotation.x = Math.PI / 2;
  hamperRim.position.y = 0.56;
  hamperGroup.add(hamperRim);

  // Used towels resting inside hamper
  const usedA = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 10, 10)), brownTowelMat), true, true);
  usedA.scale.set(1.2, 0.7, 1.0);
  usedA.position.set(-0.04, 0.54, 0.02);
  hamperGroup.add(usedA);
  const usedB = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 10, 10)), grayTowelMat), true, true);
  usedB.scale.set(1.1, 0.75, 1.1);
  usedB.position.set(0.06, 0.56, -0.04);
  hamperGroup.add(usedB);

  benchGroup.add(hamperGroup);

  root.add(benchGroup);
  addContactDisc(7.96, -9.68, 0.88, 1.56);
  addContactDisc(8.02, -8.74, 0.58, 0.58);
  colliders.push({ minX: 7.58, maxX: 8.36, minZ: -10.42, maxZ: -8.46 });

  // =========================================================================
  // 4. BACK-OF-HOUSE LOGISTICS ASSISTANT NPC (X = +7.22, Z = -9.65, facing +X)
  // =========================================================================
  const assistantGroup = new THREE.Group();
  assistantGroup.position.set(7.22, floorY, -9.65);
  assistantGroup.rotation.y = Math.PI / 2;

  const skinMat = track(new THREE.MeshStandardMaterial({ color: '#ebc8b1', roughness: 0.68 }));
  const knitMat = track(new THREE.MeshStandardMaterial({ color: '#ddd5c7', roughness: 0.78 }));
  const apronMat = track(new THREE.MeshStandardMaterial({ color: '#394148', roughness: 0.80 }));
  const pantsMat = track(new THREE.MeshStandardMaterial({ color: '#27292c', roughness: 0.82 }));
  const aHairMat = track(new THREE.MeshStandardMaterial({ color: '#35251d', roughness: 0.56 }));

  const aLegGeo = track(new THREE.CapsuleGeometry(0.054, 0.50, 6, 10));
  const aLegL = addShadow(new THREE.Mesh(aLegGeo, pantsMat), true, true);
  aLegL.position.set(-0.085, 0.36, 0);
  assistantGroup.add(aLegL);
  const aLegR = addShadow(new THREE.Mesh(aLegGeo, pantsMat), true, true);
  aLegR.position.set(0.085, 0.36, 0);
  assistantGroup.add(aLegR);

  const aShirt = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.135, 0.145, 0.48, 16)), knitMat), true, true);
  aShirt.position.y = 1.02;
  assistantGroup.add(aShirt);

  const aApron = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.145, 0.175, 0.68, 16)), apronMat), true, true);
  aApron.position.set(0, 0.78, 0.015);
  assistantGroup.add(aApron);

  const aArmGeo = track(new THREE.CapsuleGeometry(0.042, 0.35, 6, 10));
  const aArmL = addShadow(new THREE.Mesh(aArmGeo, knitMat), true, true);
  aArmL.position.set(-0.19, 1.00, 0.10);
  aArmL.rotation.set(-0.62, 0, 0.14);
  assistantGroup.add(aArmL);

  const aArmR = addShadow(new THREE.Mesh(aArmGeo, knitMat), true, true);
  aArmR.position.set(0.19, 1.00, 0.10);
  aArmR.rotation.set(-0.62, 0, -0.14);
  assistantGroup.add(aArmR);

  // Holding a freshly folded cream towel in front
  const heldTowel = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.055, 0.18)), creamTowelMat), true, true);
  heldTowel.position.set(0, 0.90, 0.24);
  assistantGroup.add(heldTowel);

  const aHeadGroup = new THREE.Group();
  aHeadGroup.position.y = 1.43;
  const aHead = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.114, 18, 16)), skinMat), true, true);
  aHeadGroup.add(aHead);
  const aHair = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.124, 18, 14)), aHairMat), true, true);
  aHair.position.set(0, 0.022, -0.016);
  aHeadGroup.add(aHair);
  assistantGroup.add(aHeadGroup);

  root.add(assistantGroup);
  addContactDisc(7.22, -9.65, 0.62, 0.62);
  colliders.push({ minX: 6.96, maxX: 7.48, minZ: -9.90, maxZ: -9.40 });

  // =========================================================================
  // 5. LAYER-1 INTERACTIVE RAYCAST PROXIES FOR BLOCK 8
  // =========================================================================
  const makeHitProxy = (label: string, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const hit = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, h, d)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hit.position.set(x, y, z);
    hit.layers.enable(1);
    root.add(hit);
    interactives.push({ id: 'laundry-restroom', label, object: hit });
  };

  makeHitProxy('洗手間洗手台與感應備品', 0.85, 1.85, 1.40, 4.65, floorY + 0.92, -9.85);
  makeHitProxy('滾筒洗烘衣機與洗滌水槽', 2.05, 1.55, 0.85, 7.32, floorY + 0.78, -11.42);
  makeHitProxy('熱毛巾折疊工作台與洗劑架', 0.95, 1.85, 1.85, 7.82, floorY + 0.92, -9.45);

  const laundryPositions: THREE.Vector3[] = [
    new THREE.Vector3(5.35, floorY, -9.65),
    new THREE.Vector3(6.85, floorY, -10.35),
    new THREE.Vector3(6.85, floorY, -9.25),
  ];

  function update(elapsed: number) {
    aHeadGroup.rotation.y = Math.sin(elapsed * 0.68) * 0.10;
    aHeadGroup.rotation.x = Math.sin(elapsed * 1.35) * 0.04;
    assistantGroup.position.y = floorY + Math.sin(elapsed * 1.85) * 0.004;
    heldTowel.position.y = 0.90 + Math.sin(elapsed * 1.85) * 0.008;
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    laundryPositions,
    update,
    dispose,
  };
}
