import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import {
  createBookingTabletTexture,
  createColorChartHeaderTexture,
  createConsultationSheetTexture,
  createHairStyleCardTexture,
  createLinenFabricTextures,
  createMagazineCoverTexture,
  createReceptionLogoWallTexture,
  createWarmMarbleTextures,
  createWovenMatTextures,
} from './textures';
import { ColliderBox, InteractiveTarget } from './types';

export interface ReceptionLoungeResult {
  receptionWorldPos: THREE.Vector3;
  lookbookWorldPos: THREE.Vector3;
  waitingWorldPos: THREE.Vector3;
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildReceptionAndLookbook(
  rig: EnvironmentRig,
  colliders: ColliderBox[],
  cameraOccluders: THREE.Object3D[],
  interactives: InteractiveTarget[],
  sharedWoodSlatMat: THREE.MeshStandardMaterial,
  sharedDarkBronzeMat: THREE.MeshStandardMaterial,
  sharedBrassMat: THREE.MeshStandardMaterial
): ReceptionLoungeResult {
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

  // --- Shared Block 2 PBR Materials ---
  const marbleTex = trackPBR(createWarmMarbleTextures(anisotropy, 2, 1));
  const linenTex = trackPBR(createLinenFabricTextures(anisotropy, 3, 3));
  const matTex = trackPBR(createWovenMatTextures(anisotropy));

  const marbleMat = track(
    new THREE.MeshStandardMaterial({
      map: marbleTex.map,
      roughnessMap: marbleTex.roughnessMap,
      bumpMap: marbleTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.38,
      metalness: 0.04,
    })
  );

  const linenMat = track(
    new THREE.MeshStandardMaterial({
      map: linenTex.map,
      roughnessMap: linenTex.roughnessMap,
      bumpMap: linenTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.88,
      metalness: 0.01,
    })
  );

  const wovenMatMaterial = track(
    new THREE.MeshStandardMaterial({
      map: matTex.map,
      roughnessMap: matTex.roughnessMap,
      bumpMap: matTex.bumpMap,
      bumpScale: 0.024,
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  const walnutMat = track(new THREE.MeshStandardMaterial({ color: '#5c3c28', roughness: 0.46, metalness: 0.05 }));
  const oakTrimMat = track(new THREE.MeshStandardMaterial({ color: '#9f7249', roughness: 0.56, metalness: 0.04 }));
  const ceramicMat = track(new THREE.MeshStandardMaterial({ color: '#e6dfd3', roughness: 0.25, metalness: 0.04 }));
  const sakuraPillowMat = track(new THREE.MeshStandardMaterial({ color: '#cfa0a8', roughness: 0.86, metalness: 0.01 }));
  const taupePillowMat = track(new THREE.MeshStandardMaterial({ color: '#8f8377', roughness: 0.86, metalness: 0.01 }));

  // =========================================================================
  // 1. ENTRANCE WOVEN DOORMAT & WARM FROSTED-GLASS GLOBE PENDANT LIGHTS
  // =========================================================================
  const doormat = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.018, 0.92)), wovenMatMaterial),
    false,
    true
  );
  doormat.position.set(-0.28, floorY + 0.009, 1.35);
  root.add(doormat);

  const globeGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#fff2de',
      emissive: new THREE.Color('#ffd394'),
      emissiveIntensity: 0.35,
      roughness: 0.28,
      metalness: 0.05,
    })
  );
  rig.registerEmissive({
    material: globeGlassMat,
    dayIntensity: 0.32,
    duskIntensity: 0.72,
    nightIntensity: 0.96, // calibrated softly right around bloom threshold for gentle warm halo
  });

  const buildGlobePendant = (px: number, globeY: number, pz: number, radius: number, lightIntensity: number) => {
    const pGroup = new THREE.Group();
    const dropLen = ceilingY - globeY;

    const canopy = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.075, 0.04, 16)), sharedBrassMat);
    canopy.position.set(px, ceilingY - 0.02, pz);
    pGroup.add(canopy);

    const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, dropLen, 10)), sharedBrassMat);
    rod.position.set(px, ceilingY - dropLen / 2, pz);
    pGroup.add(rod);

    const socket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.04, 0.06, 14)), sharedBrassMat);
    socket.position.set(px, globeY + radius + 0.01, pz);
    pGroup.add(socket);

    const globe = new THREE.Mesh(track(new THREE.SphereGeometry(radius, 24, 20)), globeGlassMat);
    globe.position.set(px, globeY, pz);
    pGroup.add(globe);

    const pLight = new THREE.PointLight('#ffd69e', 0.45, 7.5, 1.7);
    pLight.position.set(px, globeY - 0.12, pz);
    pGroup.add(pLight);
    rig.registerLight({
      light: pLight,
      dayIntensity: lightIntensity * 0.35,
      duskIntensity: lightIntensity * 0.75,
      nightIntensity: lightIntensity,
    });

    root.add(pGroup);
  };

  buildGlobePendant(-0.25, 2.92, 0.85, 0.14, 1.8);  // Entrance vestibule pendant
  buildGlobePendant(0.65, 2.68, -2.35, 0.16, 2.1);  // Reception counter pendant 1
  buildGlobePendant(1.75, 2.86, -2.35, 0.14, 1.9);  // Reception counter pendant 2
  buildGlobePendant(-2.15, 2.75, -0.05, 0.15, 1.8); // Waiting lounge pendant

  // =========================================================================
  // 2. WAITING LOUNGE (SOFA, WALNUT COFFEE TABLE, MAGAZINES, WELCOME TEA, PLANT)
  // =========================================================================
  const loungeGroup = new THREE.Group();
  root.add(loungeGroup);

  // Two-Seater Linen Sofa (at X = -2.65, Z = -0.15, facing +X toward center lobby)
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-2.68, floorY, -0.15);
  sofaGroup.rotation.y = Math.PI / 2;

  const legGeo = track(new THREE.CylinderGeometry(0.028, 0.018, 0.18, 12));
  for (const [lx, lz] of [
    [-0.68, -0.32],
    [0.68, -0.32],
    [-0.68, 0.32],
    [0.68, 0.32],
  ]) {
    const leg = addShadow(new THREE.Mesh(legGeo, walnutMat), true, true);
    leg.position.set(lx, 0.09, lz);
    sofaGroup.add(leg);
  }

  const sofaBase = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.12, 0.78)), walnutMat), true, true);
  sofaBase.position.y = 0.22;
  sofaGroup.add(sofaBase);

  const seatCushionGeo = track(new THREE.BoxGeometry(0.68, 0.16, 0.68));
  const seatL = addShadow(new THREE.Mesh(seatCushionGeo, linenMat), true, true);
  seatL.position.set(-0.35, 0.36, 0.03);
  sofaGroup.add(seatL);
  const seatR = addShadow(new THREE.Mesh(seatCushionGeo, linenMat), true, true);
  seatR.position.set(0.35, 0.36, 0.03);
  sofaGroup.add(seatR);

  const backCushionGeo = track(new THREE.BoxGeometry(0.68, 0.38, 0.16));
  const backL = addShadow(new THREE.Mesh(backCushionGeo, linenMat), true, true);
  backL.position.set(-0.35, 0.58, -0.26);
  backL.rotation.x = -0.14;
  sofaGroup.add(backL);
  const backR = addShadow(new THREE.Mesh(backCushionGeo, linenMat), true, true);
  backR.position.set(0.35, 0.58, -0.26);
  backR.rotation.x = -0.14;
  sofaGroup.add(backR);

  const armGeo = track(new THREE.BoxGeometry(0.14, 0.34, 0.76));
  const sofaArmL = addShadow(new THREE.Mesh(armGeo, linenMat), true, true);
  sofaArmL.position.set(-0.74, 0.44, 0);
  sofaGroup.add(sofaArmL);
  const sofaArmR = addShadow(new THREE.Mesh(armGeo, linenMat), true, true);
  sofaArmR.position.set(0.74, 0.44, 0);
  sofaGroup.add(sofaArmR);

  // Accent throw pillows
  const pillowGeo = track(new THREE.BoxGeometry(0.28, 0.26, 0.09));
  const p1 = addShadow(new THREE.Mesh(pillowGeo, sakuraPillowMat), true, true);
  p1.position.set(-0.52, 0.54, -0.12);
  p1.rotation.set(-0.22, 0.28, 0.08);
  sofaGroup.add(p1);
  const p2 = addShadow(new THREE.Mesh(pillowGeo, taupePillowMat), true, true);
  p2.position.set(0.52, 0.54, -0.12);
  p2.rotation.set(-0.22, -0.25, -0.08);
  sofaGroup.add(p2);

  loungeGroup.add(sofaGroup);
  colliders.push({ minX: -3.12, maxX: -2.24, minZ: -0.98, maxZ: 0.68 });

  // Walnut Round Coffee Table (at X = -1.72, Z = -0.15)
  const tableGroup = new THREE.Group();
  tableGroup.position.set(-1.72, floorY, -0.15);

  const tableTop = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.38, 0.36, 0.038, 32)), walnutMat), true, true);
  tableTop.position.y = 0.42;
  tableGroup.add(tableTop);

  const tableLegGeo = track(new THREE.CylinderGeometry(0.022, 0.016, 0.42, 10));
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const tLeg = addShadow(new THREE.Mesh(tableLegGeo, walnutMat), true, true);
    tLeg.position.set(Math.cos(angle) * 0.20, 0.21, Math.sin(angle) * 0.20);
    tLeg.rotation.z = -Math.cos(angle) * 0.14;
    tLeg.rotation.x = Math.sin(angle) * 0.14;
    tableGroup.add(tLeg);
  }

  // Fashion Hair Magazines on Coffee Table
  const magTex1 = track(createMagazineCoverTexture('HAIR MODE', 'AUTUMN ISSUE · VOL.24', anisotropy));
  const magTex2 = track(createMagazineCoverTexture('SAKURA', 'NATURAL COLOR BOOK', anisotropy));
  const mag1 = addShadow(
    new THREE.Mesh(
      track(new THREE.BoxGeometry(0.20, 0.012, 0.27)),
      [ceramicMat, ceramicMat, track(new THREE.MeshStandardMaterial({ map: magTex1, roughness: 0.4 })), ceramicMat, ceramicMat, ceramicMat]
    ),
    true,
    true
  );
  mag1.position.set(-0.11, 0.445, 0.10);
  mag1.rotation.y = 0.26;
  tableGroup.add(mag1);

  const mag2 = addShadow(
    new THREE.Mesh(
      track(new THREE.BoxGeometry(0.19, 0.01, 0.25)),
      [ceramicMat, ceramicMat, track(new THREE.MeshStandardMaterial({ map: magTex2, roughness: 0.4 })), ceramicMat, ceramicMat, ceramicMat]
    ),
    true,
    true
  );
  mag2.position.set(-0.08, 0.456, 0.07);
  mag2.rotation.y = -0.14;
  tableGroup.add(mag2);

  // Welcome Tea Tray (Japanese herbal teapot + 2 ceramic cups)
  const tray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.018, 0.21)), oakTrimMat), true, true);
  tray.position.set(0.14, 0.448, -0.08);
  tray.rotation.y = -0.22;
  tableGroup.add(tray);

  const teaPotProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.052, 0.035),
    new THREE.Vector2(0.044, 0.078),
    new THREE.Vector2(0.025, 0.095),
    new THREE.Vector2(0.0, 0.095),
  ];
  const teapot = addShadow(new THREE.Mesh(track(new THREE.LatheGeometry(teaPotProfile, 18)), ceramicMat), true, true);
  teapot.position.set(0.11, 0.458, -0.11);
  tableGroup.add(teapot);

  const teapotLid = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 10, 10)), walnutMat);
  teapotLid.position.set(0.11, 0.558, -0.11);
  tableGroup.add(teapotLid);

  const cupGeo = track(new THREE.CylinderGeometry(0.024, 0.018, 0.042, 16));
  const teaLiquidMat = track(new THREE.MeshStandardMaterial({ color: '#b8763e', roughness: 0.15 }));
  const teaDiskGeo = track(new THREE.CircleGeometry(0.021, 14));
  for (const [cx, cz] of [
    [0.20, -0.05],
    [0.14, -0.01],
  ]) {
    const cup = addShadow(new THREE.Mesh(cupGeo, ceramicMat), true, true);
    cup.position.set(cx, 0.478, cz);
    tableGroup.add(cup);

    const tea = new THREE.Mesh(teaDiskGeo, teaLiquidMat);
    tea.rotation.x = -Math.PI / 2;
    tea.position.set(cx, 0.495, cz);
    tableGroup.add(tea);
  }

  loungeGroup.add(tableGroup);
  colliders.push({ minX: -2.14, maxX: -1.30, minZ: -0.56, maxZ: 0.26 });

  // Indoor Potted Foliage Plant beside sofa (at X = -2.85, Z = 0.98)
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-2.85, floorY, 0.98);
  const potProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.19, 0.34),
    new THREE.Vector2(0.175, 0.35),
    new THREE.Vector2(0.0, 0.32),
  ];
  const pot = addShadow(new THREE.Mesh(track(new THREE.LatheGeometry(potProfile, 20)), ceramicMat), true, true);
  plantGroup.add(pot);

  const trunkMat = track(new THREE.MeshStandardMaterial({ color: '#5b4230', roughness: 0.85 }));
  const stem = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.028, 0.72, 10)), trunkMat), true, false);
  stem.position.y = 0.62;
  plantGroup.add(stem);

  const foliageMat = track(new THREE.MeshStandardMaterial({ color: '#4c7048', roughness: 0.68, side: THREE.DoubleSide }));
  const leafGeo = track(new THREE.CircleGeometry(0.14, 10));
  for (let i = 0; i < 11; i++) {
    const angle = i * 1.15;
    const h = 0.56 + i * 0.055;
    const leaf = addShadow(new THREE.Mesh(leafGeo, foliageMat), true, true);
    leaf.position.set(Math.cos(angle) * 0.14, h, Math.sin(angle) * 0.14);
    leaf.rotation.set(-0.55 + (i % 3) * 0.15, angle, 0.2);
    leaf.scale.set(0.85, 1.35, 1);
    plantGroup.add(leaf);
  }
  loungeGroup.add(plantGroup);
  colliders.push({ minX: -3.12, maxX: -2.58, minZ: 0.72, maxZ: 1.24 });

  // =========================================================================
  // 3. RECEPTION COUNTER (MARBLE + WOOD), PROPS, NPC & BACKDROP LOGO WALL
  // =========================================================================
  const counterGroup = new THREE.Group();
  counterGroup.position.set(1.25, floorY, -2.35);

  // Recessed dark bronze toe-kick
  const toeKick = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(2.72, 0.10, 0.62)), sharedDarkBronzeMat), true, true);
  toeKick.position.y = 0.05;
  counterGroup.add(toeKick);

  // Left Wood Slat Counter Body + Right Warm Gray Marble Counter Block (Streamlined splice)
  const woodBody = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.52, 0.90, 0.72)), sharedWoodSlatMat), true, true);
  woodBody.position.set(-0.62, 0.55, 0);
  counterGroup.add(woodBody);

  const marbleBody = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.30, 0.92, 0.76)), marbleMat), true, true);
  marbleBody.position.set(0.76, 0.56, 0);
  counterGroup.add(marbleBody);

  // Main Marble Countertop Slab + Raised Wooden Transaction Ledge
  const mainSlab = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(2.86, 0.06, 0.80)), marbleMat), true, true);
  mainSlab.position.set(0.06, 1.03, 0);
  counterGroup.add(mainSlab);

  const frontLedge = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 0.12, 0.22)), oakTrimMat), true, true);
  frontLedge.position.set(-0.60, 1.12, 0.28);
  counterGroup.add(frontLedge);

  // --- Countertop Props ---
  // 1) Touchscreen Booking Tablet on Aluminum Stand
  const tabletStand = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.12, 0.12)), sharedDarkBronzeMat), true, true);
  tabletStand.position.set(-0.68, 1.12, -0.10);
  counterGroup.add(tabletStand);

  const tabletFrame = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.22, 0.02)), sharedDarkBronzeMat), true, true);
  tabletFrame.position.set(-0.68, 1.24, -0.08);
  tabletFrame.rotation.x = -0.35;
  tabletFrame.rotation.y = 0.18;
  counterGroup.add(tabletFrame);

  const tabletTex = track(createBookingTabletTexture(anisotropy));
  const tabletScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.29, 0.19)),
    track(
      new THREE.MeshStandardMaterial({
        map: tabletTex,
        emissiveMap: tabletTex,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.42,
        roughness: 0.18,
      })
    )
  );
  tabletScreen.position.set(-0.68, 1.24, -0.068);
  tabletScreen.rotation.x = -0.35;
  tabletScreen.rotation.y = 0.18;
  counterGroup.add(tabletScreen);

  // 2) Handwritten Consultation Clipboard + Brass Pen
  const sheetTex = track(createConsultationSheetTexture(anisotropy));
  const clipboard = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.23, 0.014, 0.31)), walnutMat), true, true);
  clipboard.position.set(-0.08, 1.068, 0.10);
  clipboard.rotation.y = -0.14;
  counterGroup.add(clipboard);

  const paper = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.20, 0.27)),
    track(new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.85 }))
  );
  paper.rotation.x = -Math.PI / 2;
  paper.rotation.z = -0.14;
  paper.position.set(-0.08, 1.076, 0.10);
  counterGroup.add(paper);

  const clipMetal = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.018, 0.032)), sharedBrassMat);
  clipMetal.position.set(-0.06, 1.08, -0.03);
  clipMetal.rotation.y = -0.14;
  counterGroup.add(clipMetal);

  const pen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.005, 0.004, 0.15, 8)), sharedBrassMat);
  pen.rotation.set(Math.PI / 2, 0, 0.35);
  pen.position.set(0.08, 1.066, 0.14);
  counterGroup.add(pen);

  // 3) Business Card & Stamp Card Holder
  const cardHolder = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.04, 0.07)), oakTrimMat), true, true);
  cardHolder.position.set(0.42, 1.08, 0.18);
  counterGroup.add(cardHolder);
  const cardStack = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.05, 0.02)), ceramicMat);
  cardStack.position.set(0.42, 1.115, 0.18);
  cardStack.rotation.x = -0.22;
  counterGroup.add(cardStack);

  // 4) Contactless Card Reader
  const readerBase = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.10, 0.045, 0.15)), sharedDarkBronzeMat), true, true);
  readerBase.position.set(0.74, 1.085, 0.14);
  readerBase.rotation.x = -0.24;
  counterGroup.add(readerBase);
  const readerScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.075, 0.055)),
    track(new THREE.MeshStandardMaterial({ color: '#1b2c2a', emissive: '#3b7369', emissiveIntensity: 0.45 }))
  );
  readerScreen.rotation.x = -Math.PI / 2 - 0.24;
  readerScreen.position.set(0.74, 1.112, 0.115);
  counterGroup.add(readerScreen);

  // 5) Small Dried Flower Stoneware Vase
  const vaseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.045, 0.0),
    new THREE.Vector2(0.062, 0.07),
    new THREE.Vector2(0.028, 0.15),
    new THREE.Vector2(0.032, 0.175),
    new THREE.Vector2(0.0, 0.175),
  ];
  const vase = addShadow(new THREE.Mesh(track(new THREE.LatheGeometry(vaseProfile, 18)), ceramicMat), true, true);
  vase.position.set(1.12, 1.06, -0.08);
  counterGroup.add(vase);

  const driedStemMat = track(new THREE.MeshStandardMaterial({ color: '#8d7964', roughness: 0.88 }));
  const driedPetalMat = track(new THREE.MeshStandardMaterial({ color: '#cfa3ad', roughness: 0.82 }));
  for (let b = 0; b < 5; b++) {
    const twig = new THREE.Mesh(track(new THREE.CylinderGeometry(0.004, 0.006, 0.22, 6)), driedStemMat);
    twig.position.set(1.12 + (b - 2) * 0.015, 1.26, -0.08 + (b % 2) * 0.015);
    twig.rotation.set((b - 2) * 0.08, 0, (b - 2) * -0.11);
    counterGroup.add(twig);

    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.022, 8, 8)), driedPetalMat);
    puff.position.set(1.12 + (b - 2) * 0.032, 1.36 + (b % 2) * 0.02, -0.08 + (b % 2) * 0.02);
    counterGroup.add(puff);
  }

  // Interactive Hit Proxy for Reception Counter
  const receptionHitProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.0, 1.75, 1.15)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  receptionHitProxy.position.set(0.05, 0.9, 0.05);
  receptionHitProxy.layers.enable(1);
  counterGroup.add(receptionHitProxy);
  interactives.push({
    id: 'reception-desk',
    label: '預約接待櫃檯',
    object: receptionHitProxy,
  });

  root.add(counterGroup);
  cameraOccluders.push(woodBody, marbleBody);
  colliders.push({ minX: -0.25, maxX: 2.75, minZ: -2.85, maxZ: -1.88 });

  // --- Receptionist Staff NPC standing behind counter (X = 1.25, Z = -3.12, facing +Z) ---
  const npcGroup = new THREE.Group();
  npcGroup.position.set(1.25, floorY, -3.12);

  const npcSkinMat = track(new THREE.MeshStandardMaterial({ color: '#efd0bc', roughness: 0.66 }));
  const npcUniformMat = track(new THREE.MeshStandardMaterial({ color: '#3a302b', roughness: 0.72 }));
  const npcBlouseMat = track(new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.78 }));
  const npcHairMat = track(new THREE.MeshStandardMaterial({ color: '#2b1e18', roughness: 0.54 }));

  const npcSkirt = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.19, 0.68, 16)), npcUniformMat), true, true);
  npcSkirt.position.y = 0.56;
  npcGroup.add(npcSkirt);

  const npcBlouse = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.145, 0.42, 16)), npcBlouseMat), true, true);
  npcBlouse.position.y = 1.05;
  npcGroup.add(npcBlouse);

  const npcBlazer = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.155, 0.40, 16)), npcUniformMat), true, true);
  npcBlazer.position.set(0, 1.03, -0.02);
  npcBlazer.scale.set(1.08, 1, 0.85);
  npcGroup.add(npcBlazer);

  // Name badge on uniform
  const badge = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.025, 0.01)), sharedBrassMat);
  badge.position.set(0.08, 1.15, 0.125);
  npcGroup.add(badge);

  const npcArmGeo = track(new THREE.CapsuleGeometry(0.044, 0.36, 6, 10));
  const npcArmL = addShadow(new THREE.Mesh(npcArmGeo, npcUniformMat), true, true);
  npcArmL.position.set(-0.20, 0.98, 0.08);
  npcArmL.rotation.set(-0.42, 0, 0.14);
  npcGroup.add(npcArmL);
  const npcArmR = addShadow(new THREE.Mesh(npcArmGeo, npcUniformMat), true, true);
  npcArmR.position.set(0.20, 0.98, 0.08);
  npcArmR.rotation.set(-0.42, 0, -0.14);
  npcGroup.add(npcArmR);

  const npcHeadGroup = new THREE.Group();
  npcHeadGroup.position.y = 1.44;
  const npcHead = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.118, 18, 16)), npcSkinMat), true, true);
  npcHeadGroup.add(npcHead);
  const npcBobHair = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.128, 18, 14)), npcHairMat), true, true);
  npcBobHair.position.set(0, 0.02, -0.016);
  npcHeadGroup.add(npcBobHair);
  const npcHairSide = new THREE.Mesh(track(new THREE.CylinderGeometry(0.124, 0.132, 0.16, 16, 1, false, Math.PI * 0.25, Math.PI * 1.5)), npcHairMat);
  npcHairSide.position.set(0, -0.05, -0.015);
  npcHeadGroup.add(npcHairSide);
  npcGroup.add(npcHeadGroup);

  root.add(npcGroup);

  // --- Reception Backdrop Wall (Wood Slats + Canvas Logo Plaque at Z = -4.15) ---
  const backdropGroup = new THREE.Group();
  backdropGroup.position.set(1.25, floorY, -4.15);

  const backdropWall = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 3.55, 0.20)), sharedWoodSlatMat), true, true);
  backdropWall.position.y = 1.775;
  backdropGroup.add(backdropWall);

  const logoTex = track(createReceptionLogoWallTexture(anisotropy));
  const logoMat = track(
    new THREE.MeshStandardMaterial({
      map: logoTex,
      emissiveMap: logoTex,
      emissive: new THREE.Color('#fff2e2'),
      emissiveIntensity: 0.09, // subtle architectural glow, never blown out
      roughness: 0.72,
    })
  );
  rig.registerEmissive({
    material: logoMat,
    dayIntensity: 0.08,
    duskIntensity: 0.26,
    nightIntensity: 0.42,
  });

  const logoBoard = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 1.08, 0.06)), walnutMat), true, true);
  logoBoard.position.set(0, 2.02, 0.12);
  backdropGroup.add(logoBoard);

  const logoFace = new THREE.Mesh(track(new THREE.PlaneGeometry(2.04, 0.98)), logoMat);
  logoFace.position.set(0, 2.02, 0.154);
  backdropGroup.add(logoFace);

  root.add(backdropGroup);
  cameraOccluders.push(backdropWall);
  colliders.push({ minX: -0.60, maxX: 3.10, minZ: -4.32, maxZ: -3.95 });

  // =========================================================================
  // 4. STYLE LOOKBOOK & HAIR COLOR CHART WALL (ヘアスタイル＆カラー相談ウォール)
  // =========================================================================
  const lookbookGroup = new THREE.Group();
  lookbookGroup.position.set(5.2, floorY, -2.25);

  // Main oak architectural feature wall facing +Z (visible from lobby & storefront window)
  const lookbookWall = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(2.95, 2.85, 0.22)), oakTrimMat), true, true);
  lookbookWall.position.y = 1.425;
  lookbookGroup.add(lookbookWall);

  const wallCrown = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(3.05, 0.10, 0.34)), walnutMat), true, true);
  wallCrown.position.set(0, 2.86, 0.05);
  lookbookGroup.add(wallCrown);

  // Subtle gallery light bar illuminating posters & color chart
  const galleryLight = new THREE.PointLight('#ffe2bc', 0.55, 5.2, 1.7);
  galleryLight.position.set(0, 2.68, 0.45);
  lookbookGroup.add(galleryLight);
  rig.registerLight({
    light: galleryLight,
    dayIntensity: 0.4,
    duskIntensity: 1.1,
    nightIntensity: 1.9,
  });

  // 3 High-Res Canvas Hairstyle Lookbook Posters (ショートボブ / ミディアムレイヤー / ロングウェーブ)
  const styleKinds: Array<{ kind: 'short-bob' | 'medium-layer' | 'long-wave'; x: number }> = [
    { kind: 'short-bob', x: -0.92 },
    { kind: 'medium-layer', x: 0.0 },
    { kind: 'long-wave', x: 0.92 },
  ];

  for (const s of styleKinds) {
    const posterTex = track(createHairStyleCardTexture(s.kind, anisotropy));
    const frame = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.94, 0.045)), walnutMat), true, true);
    frame.position.set(s.x, 2.10, 0.13);
    lookbookGroup.add(frame);

    const posterFace = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.64, 0.85)),
      track(new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.58 }))
    );
    posterFace.position.set(s.x, 2.10, 0.155);
    lookbookGroup.add(posterFace);
  }

  // Lower Console Shelf + Multi-Tiered Hair Color Swatch Chart Board (カラーチャート)
  const wallShelf = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(2.75, 0.06, 0.38)), walnutMat), true, true);
  wallShelf.position.set(0, 0.88, 0.26);
  lookbookGroup.add(wallShelf);

  const chartBoard = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.62, 0.04)), walnutMat), true, true);
  chartBoard.position.set(0.38, 1.24, 0.13);
  lookbookGroup.add(chartBoard);

  const chartHeaderTex = track(createColorChartHeaderTexture(anisotropy));
  const chartHeader = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.56, 0.26)),
    track(new THREE.MeshStandardMaterial({ map: chartHeaderTex, roughness: 0.5 }))
  );
  chartHeader.position.set(-0.08, 1.36, 0.155);
  lookbookGroup.add(chartHeader);

  // 2 rows x 6 columns of 3D Glossy Hair-Strand Swatch Bundles
  const swatchColors = [
    '#281d18', '#422c20', '#5e402d', '#7b5840', '#997558', '#b79575',
    '#493a38', '#685250', '#8b686a', '#a98486', '#726a62', '#958b7e',
  ];
  const strandGeo = track(new THREE.CapsuleGeometry(0.018, 0.085, 6, 10));
  const claspGeo = track(new THREE.BoxGeometry(0.042, 0.018, 0.025));

  swatchColors.forEach((hex, idx) => {
    const row = Math.floor(idx / 6);
    const col = idx % 6;
    const sx = 0.28 + col * 0.155;
    const sy = 1.37 - row * 0.22;

    const hairMat = track(
      new THREE.MeshPhysicalMaterial({
        color: hex,
        roughness: 0.32,
        metalness: 0.04,
        clearcoat: 0.45,
        clearcoatRoughness: 0.28,
      })
    );
    const strand = addShadow(new THREE.Mesh(strandGeo, hairMat), true, true);
    strand.position.set(sx, sy, 0.165);
    lookbookGroup.add(strand);

    const clasp = new THREE.Mesh(claspGeo, sharedBrassMat);
    clasp.position.set(sx, sy + 0.052, 0.168);
    lookbookGroup.add(clasp);
  });

  // Styling Consultation Tablet Display Stand on the Left of Lookbook Shelf
  const lookTabletStand = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.10, 0.03, 16)), sharedDarkBronzeMat), true, true);
  lookTabletStand.position.set(-0.88, 0.925, 0.30);
  lookbookGroup.add(lookTabletStand);

  const lookTabletPost = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 10)), sharedDarkBronzeMat), true, true);
  lookTabletPost.position.set(-0.88, 1.04, 0.28);
  lookbookGroup.add(lookTabletPost);

  const lookTabletBody = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.25, 0.022)), sharedDarkBronzeMat), true, true);
  lookTabletBody.position.set(-0.88, 1.18, 0.30);
  lookTabletBody.rotation.x = -0.45;
  lookbookGroup.add(lookTabletBody);

  const styleCardPreviewTex = track(createHairStyleCardTexture('medium-layer', anisotropy));
  const lookTabletScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.33, 0.22)),
    track(
      new THREE.MeshStandardMaterial({
        map: styleCardPreviewTex,
        emissiveMap: styleCardPreviewTex,
        emissive: new THREE.Color('#fff5eb'),
        emissiveIntensity: 0.22,
        roughness: 0.25,
      })
    )
  );
  lookTabletScreen.position.set(-0.88, 1.18, 0.313);
  lookTabletScreen.rotation.x = -0.45;
  lookbookGroup.add(lookTabletScreen);

  // Interactive Hit Proxy for Lookbook & Color Wall
  const lookbookHitProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.0, 2.8, 0.7)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  lookbookHitProxy.position.set(0, 1.4, 0.2);
  lookbookHitProxy.layers.enable(1);
  lookbookGroup.add(lookbookHitProxy);
  interactives.push({
    id: 'lookbook-wall',
    label: '髮型風格與染髮色卡諮詢牆',
    object: lookbookHitProxy,
  });

  root.add(lookbookGroup);
  cameraOccluders.push(lookbookWall);
  colliders.push({ minX: 3.7, maxX: 6.7, minZ: -2.45, maxZ: -1.78 });

  function update(elapsed: number) {
    // Subtle alive breathing & welcoming nod for the reception staff NPC
    npcHeadGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.08;
    npcHeadGroup.rotation.x = Math.sin(elapsed * 1.3) * 0.03;
    npcGroup.position.y = floorY + Math.sin(elapsed * 2.1) * 0.004;
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    receptionWorldPos: new THREE.Vector3(1.25, floorY, -1.65),
    lookbookWorldPos: new THREE.Vector3(5.2, floorY, -1.55),
    waitingWorldPos: new THREE.Vector3(-1.72, floorY, -0.15),
    update,
    dispose,
  };
}
