import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import {
  createFragranceCardTexture,
  createGiftCardTexture,
  createParquetInlayTextures,
  createRetailProductLabelTexture,
  createShelfPlacardTexture,
  createWalnutGrainTextures,
} from './textures';
import { ColliderBox, InteractiveTarget } from './types';

export interface RetailDisplayResult {
  retailPositions: THREE.Vector3[];
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildRetailDisplay(
  rig: EnvironmentRig,
  colliders: ColliderBox[],
  cameraOccluders: THREE.Object3D[],
  interactives: InteractiveTarget[],
  sharedTimberMat: THREE.MeshStandardMaterial,
  sharedDarkBronzeMat: THREE.MeshStandardMaterial,
  sharedBrassMat: THREE.MeshStandardMaterial
): RetailDisplayResult {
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

  const addShadow = (mesh: THREE.Mesh, cast = true, receive = true) => {
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    return mesh;
  };

  // --- Shared Block 6 Materials ---
  const parquetTex = trackPBR(createParquetInlayTextures(anisotropy, 2, 3));
  const walnutTex = trackPBR(createWalnutGrainTextures(anisotropy, 1, 1));

  const parquetMat = track(
    new THREE.MeshStandardMaterial({
      map: parquetTex.map,
      roughnessMap: parquetTex.roughnessMap,
      bumpMap: parquetTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.50,
      metalness: 0.04,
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
      bumpScale: 0.012,
      roughness: 0.52,
      metalness: 0.03,
    })
  );

  const matteBlackMat = track(new THREE.MeshStandardMaterial({ color: '#222427', roughness: 0.42, metalness: 0.72 }));
  const stainlessMat = track(new THREE.MeshStandardMaterial({ color: '#cfd6dc', roughness: 0.22, metalness: 0.92 }));
  const mirrorGlassMat = track(new THREE.MeshStandardMaterial({ color: '#c8d2d8', roughness: 0.08, metalness: 0.88 }));
  const blushBottleMat = track(new THREE.MeshStandardMaterial({ color: '#dfd1cb', roughness: 0.42, metalness: 0.03 }));
  const sageBottleMat = track(new THREE.MeshStandardMaterial({ color: '#cfd6cd', roughness: 0.44, metalness: 0.03 }));
  const taupeTubeMat = track(new THREE.MeshStandardMaterial({ color: '#9f9489', roughness: 0.48, metalness: 0.08 }));
  const amberGlassMat = track(
    new THREE.MeshPhysicalMaterial({ color: '#8a552c', roughness: 0.16, clearcoat: 0.85, clearcoatRoughness: 0.12 })
  );
  const roseGlassMat = track(
    new THREE.MeshPhysicalMaterial({ color: '#b47b81', roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.14 })
  );
  const greenGlassMat = track(
    new THREE.MeshPhysicalMaterial({ color: '#5f7b65', roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.14 })
  );

  // Soft warm under-shelf LED strip material (capped well below 0.92 bloom threshold)
  const shelfLedMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffdfae',
      emissive: new THREE.Color('#ffcb82'),
      emissiveIntensity: 0.18,
      roughness: 0.36,
    })
  );
  rig.registerEmissive({
    material: shelfLedMat,
    dayIntensity: 0.16,
    duskIntensity: 0.34,
    nightIntensity: 0.50,
  });

  // =========================================================================
  // 1. LIGHT OAK PARQUET FLOOR INLAY (X: 6.00..8.40, Z: -1.92..+1.75)
  // =========================================================================
  const parquetFloor = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(2.40, 0.010, 3.67)), parquetMat),
    false,
    true
  );
  parquetFloor.position.set(7.20, floorY + 0.005, -0.085);
  root.add(parquetFloor);

  // Subtle brass inlay border strip along west edge of parquet
  const borderWest = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.011, 3.67)), sharedBrassMat);
  borderWest.position.set(6.00, floorY + 0.0055, -0.085);
  root.add(borderWest);

  // =========================================================================
  // 2. MULTI-TIER HAIR CARE RETAIL SHELF (ヘアケア商品棚 at X = 8.18, Z = -0.45)
  // =========================================================================
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(8.18, floorY, -0.45);

  const shelfLen = 2.66;
  const shelfDepth = 0.42;
  const shelfHeight = 2.26;

  // Timber back panel & matte-black steel uprights
  const shelfBack = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.04, shelfHeight, shelfLen)), walnutMat),
    true,
    true
  );
  shelfBack.position.set(0.19, shelfHeight / 2, 0);
  shelfGroup.add(shelfBack);
  cameraOccluders.push(shelfBack);

  const postGeo = track(new THREE.BoxGeometry(shelfDepth, shelfHeight, 0.045));
  for (const pz of [-shelfLen / 2 + 0.025, -shelfLen / 6, shelfLen / 6, shelfLen / 2 - 0.025]) {
    const post = addShadow(new THREE.Mesh(postGeo, matteBlackMat), true, true);
    post.position.set(0, shelfHeight / 2, pz);
    shelfGroup.add(post);
  }

  // Base plinth & crown bar
  const basePlinth = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(shelfDepth, 0.14, shelfLen)), sharedDarkBronzeMat),
    true,
    true
  );
  basePlinth.position.set(0, 0.07, 0);
  shelfGroup.add(basePlinth);

  const topCrown = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(shelfDepth + 0.02, 0.06, shelfLen + 0.04)), walnutMat),
    true,
    true
  );
  topCrown.position.set(-0.01, shelfHeight - 0.03, 0);
  shelfGroup.add(topCrown);

  // Soft warm display light above shelf (balanced to prevent blowout on light bottles)
  const retailLight = new THREE.PointLight('#ffe4be', 0.4, 5.2, 1.75);
  retailLight.position.set(-0.55, 2.35, 0);
  shelfGroup.add(retailLight);
  rig.registerLight({
    light: retailLight,
    dayIntensity: 0.38,
    duskIntensity: 0.78,
    nightIntensity: 1.15,
  });

  // 4 Shelf Tiers with Under-Shelf LEDs & Hair-Type Placards
  const shelfLevels = [
    {
      y: 0.42,
      title: '造型髮乳 · 定型噴霧',
      sub: '自然彈力與抗熱防護',
      kind: 'styling-milk' as const,
    },
    {
      y: 0.90,
      title: '植萃護髮油（ヘアオイル）',
      sub: '輕盈光澤 · 撫平毛躁',
      kind: 'hair-oil' as const,
    },
    {
      y: 1.38,
      title: '深層滋養髮膜（トリートメント）',
      sub: '染燙受損與分岔修護',
      kind: 'repair-treatment' as const,
    },
    {
      y: 1.86,
      title: '胺基酸洗髮精（シャンプー）',
      sub: '乾燥・細軟髮溫和潔淨',
      kind: 'moisture-shampoo' as const,
    },
  ];

  const shelfBoardGeo = track(new THREE.BoxGeometry(shelfDepth - 0.03, 0.035, shelfLen - 0.04));
  const ledStripGeo = track(new THREE.BoxGeometry(0.02, 0.012, shelfLen - 0.14));

  // Shared product geometries
  const pumpBottleProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.038, 0.0),
    new THREE.Vector2(0.040, 0.16),
    new THREE.Vector2(0.018, 0.195),
    new THREE.Vector2(0.018, 0.215),
    new THREE.Vector2(0.0, 0.215),
  ];
  const pumpBottleGeo = track(new THREE.LatheGeometry(pumpBottleProfile, 16));
  const bottleLabelGeo = track(new THREE.CylinderGeometry(0.041, 0.041, 0.105, 16, 1, true));
  const jarGeo = track(new THREE.CylinderGeometry(0.048, 0.045, 0.095, 18));
  const mistCanGeo = track(new THREE.CylinderGeometry(0.025, 0.025, 0.20, 14));

  const labelMaterials = {
    'moisture-shampoo': track(
      new THREE.MeshStandardMaterial({
        map: createRetailProductLabelTexture('moisture-shampoo', anisotropy),
        roughness: 0.55,
      })
    ),
    'repair-treatment': track(
      new THREE.MeshStandardMaterial({
        map: createRetailProductLabelTexture('repair-treatment', anisotropy),
        roughness: 0.55,
      })
    ),
    'hair-oil': track(
      new THREE.MeshStandardMaterial({
        map: createRetailProductLabelTexture('hair-oil', anisotropy),
        roughness: 0.50,
      })
    ),
    'styling-milk': track(
      new THREE.MeshStandardMaterial({
        map: createRetailProductLabelTexture('styling-milk', anisotropy),
        roughness: 0.55,
      })
    ),
  };

  shelfLevels.forEach((tier) => {
    const board = addShadow(new THREE.Mesh(shelfBoardGeo, sharedTimberMat), true, true);
    board.position.set(-0.01, tier.y, 0);
    shelfGroup.add(board);

    // Subtle recessed LED bar under the shelf above
    const led = new THREE.Mesh(ledStripGeo, shelfLedMat);
    led.position.set(-0.16, tier.y - 0.022, 0);
    shelfGroup.add(led);

    // Concise shelf-edge placard facing -X
    const placardTex = track(createShelfPlacardTexture(tier.title, tier.sub, anisotropy));
    const placard = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.36, 0.09)),
      track(new THREE.MeshStandardMaterial({ map: placardTex, roughness: 0.48 }))
    );
    placard.position.set(-0.206, tier.y + 0.015, -0.78);
    placard.rotation.y = -Math.PI / 2;
    shelfGroup.add(placard);

    const shelfSurfaceY = tier.y + 0.018;

    // Populate 3 bays across Z (-0.85, 0, +0.85)
    for (const bayZ of [-0.85, 0, 0.85]) {
      for (let i = -2; i <= 2; i++) {
        const pz = bayZ + i * 0.135;
        if (tier.kind === 'moisture-shampoo') {
          const b = addShadow(new THREE.Mesh(pumpBottleGeo, blushBottleMat), true, true);
          b.position.set(-0.02, shelfSurfaceY, pz);
          shelfGroup.add(b);
          const lbl = new THREE.Mesh(bottleLabelGeo, labelMaterials['moisture-shampoo']);
          lbl.position.set(-0.02, shelfSurfaceY + 0.085, pz);
          lbl.rotation.y = Math.PI;
          shelfGroup.add(lbl);
          const nozzle = new THREE.Mesh(track(new THREE.BoxGeometry(0.036, 0.012, 0.012)), matteBlackMat);
          nozzle.position.set(-0.036, shelfSurfaceY + 0.228, pz);
          shelfGroup.add(nozzle);
        } else if (tier.kind === 'repair-treatment') {
          if (i % 2 === 0) {
            const jar = addShadow(new THREE.Mesh(jarGeo, sageBottleMat), true, true);
            jar.position.set(-0.02, shelfSurfaceY + 0.048, pz);
            shelfGroup.add(jar);
            const lid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.049, 0.049, 0.022, 18)), walnutMat);
            lid.position.set(-0.02, shelfSurfaceY + 0.105, pz);
            shelfGroup.add(lid);
          } else {
            const b = addShadow(new THREE.Mesh(pumpBottleGeo, sageBottleMat), true, true);
            b.position.set(-0.02, shelfSurfaceY, pz);
            b.scale.setScalar(0.92);
            shelfGroup.add(b);
            const lbl = new THREE.Mesh(bottleLabelGeo, labelMaterials['repair-treatment']);
            lbl.position.set(-0.02, shelfSurfaceY + 0.078, pz);
            lbl.scale.setScalar(0.92);
            lbl.rotation.y = Math.PI;
            shelfGroup.add(lbl);
          }
        } else if (tier.kind === 'hair-oil') {
          const glassMat = i % 2 === 0 ? amberGlassMat : roseGlassMat;
          const b = addShadow(new THREE.Mesh(pumpBottleGeo, glassMat), true, true);
          b.position.set(-0.02, shelfSurfaceY, pz);
          b.scale.setScalar(0.82);
          shelfGroup.add(b);
          const lbl = new THREE.Mesh(bottleLabelGeo, labelMaterials['hair-oil']);
          lbl.position.set(-0.02, shelfSurfaceY + 0.07, pz);
          lbl.scale.setScalar(0.82);
          lbl.rotation.y = Math.PI;
          shelfGroup.add(lbl);
          const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 12)), sharedBrassMat);
          cap.position.set(-0.02, shelfSurfaceY + 0.188, pz);
          shelfGroup.add(cap);
        } else {
          if (i < 0) {
            const can = addShadow(new THREE.Mesh(mistCanGeo, stainlessMat), true, true);
            can.position.set(-0.02, shelfSurfaceY + 0.10, pz);
            shelfGroup.add(can);
            const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.032, 12)), matteBlackMat);
            cap.position.set(-0.02, shelfSurfaceY + 0.214, pz);
            shelfGroup.add(cap);
          } else {
            const tube = addShadow(new THREE.Mesh(pumpBottleGeo, taupeTubeMat), true, true);
            tube.position.set(-0.02, shelfSurfaceY, pz);
            tube.scale.setScalar(0.88);
            shelfGroup.add(tube);
            const lbl = new THREE.Mesh(bottleLabelGeo, labelMaterials['styling-milk']);
            lbl.position.set(-0.02, shelfSurfaceY + 0.075, pz);
            lbl.scale.setScalar(0.88);
            lbl.rotation.y = Math.PI;
            shelfGroup.add(lbl);
          }
        }
      }
    }
  });

  const shelfHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.60, 2.35, 2.75)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  shelfHit.position.set(0, 1.15, 0);
  shelfHit.layers.enable(1);
  shelfGroup.add(shelfHit);
  interactives.push({
    id: 'retail-shelf',
    label: '美髮產品陳列架',
    object: shelfHit,
  });

  root.add(shelfGroup);
  colliders.push({ minX: 7.90, maxX: 8.44, minZ: -1.82, maxZ: 0.92 });

  // =========================================================================
  // 3. GIFT SET DISPLAY TABLE (洗護髮禮盒區展示台 at X = 7.62, Z = +1.36)
  // =========================================================================
  const giftGroup = new THREE.Group();
  giftGroup.position.set(7.62, floorY, 1.36);

  const giftLegsGeo = track(new THREE.BoxGeometry(0.04, 0.74, 0.04));
  for (const lx of [-0.38, 0.38]) {
    for (const lz of [-0.24, 0.24]) {
      const leg = addShadow(new THREE.Mesh(giftLegsGeo, matteBlackMat), true, true);
      leg.position.set(lx, 0.37, lz);
      giftGroup.add(leg);
    }
  }
  const giftTop = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.86, 0.045, 0.56)), walnutMat), true, true);
  giftTop.position.y = 0.76;
  giftGroup.add(giftTop);

  const giftRiser = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.14, 0.44)), sharedTimberMat), true, true);
  giftRiser.position.set(0.18, 0.85, -0.02);
  giftGroup.add(giftRiser);

  // Gift Box 1: Shampoo & Treatment Duo Gift Set with Satin Ribbon & Sakura Card (on Riser)
  const ribbonMat = track(new THREE.MeshStandardMaterial({ color: '#c47480', roughness: 0.36, metalness: 0.15 }));
  const giftBoxCreamMat = track(new THREE.MeshStandardMaterial({ color: '#e2d7cb', roughness: 0.58 }));
  const giftBoxSageMat = track(new THREE.MeshStandardMaterial({ color: '#bfc7bd', roughness: 0.60 }));

  const box1 = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.085, 0.22)), giftBoxCreamMat), true, true);
  box1.position.set(0.18, 0.962, -0.04);
  giftGroup.add(box1);

  const ribX = new THREE.Mesh(track(new THREE.BoxGeometry(0.286, 0.09, 0.024)), ribbonMat);
  ribX.position.copy(box1.position);
  giftGroup.add(ribX);
  const ribZ = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.09, 0.226)), ribbonMat);
  ribZ.position.copy(box1.position);
  giftGroup.add(ribZ);

  const bowL = new THREE.Mesh(track(new THREE.TorusGeometry(0.022, 0.007, 8, 14)), ribbonMat);
  bowL.position.set(0.16, 1.015, -0.04);
  bowL.rotation.set(Math.PI / 2.4, 0.3, 0.4);
  giftGroup.add(bowL);
  const bowR = new THREE.Mesh(track(new THREE.TorusGeometry(0.022, 0.007, 8, 14)), ribbonMat);
  bowR.position.set(0.20, 1.015, -0.04);
  bowR.rotation.set(Math.PI / 2.4, -0.3, -0.4);
  giftGroup.add(bowR);

  // Gift Card with Dried Sakura Emblem standing beside Gift Box 1
  const giftCardTex = track(createGiftCardTexture(anisotropy));
  const giftCardStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.015, 0.03)), sharedBrassMat);
  giftCardStand.position.set(0.18, 0.928, 0.13);
  giftGroup.add(giftCardStand);
  const giftCard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.15, 0.11, 0.006)),
    track(new THREE.MeshStandardMaterial({ map: giftCardTex, roughness: 0.55 }))
  );
  giftCard.position.set(0.18, 0.985, 0.13);
  giftCard.rotation.x = -0.18;
  giftGroup.add(giftCard);

  // Gift Box 2: Open Presentation Box showing mini Shampoo + Treatment Bottles
  const openTray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.045, 0.20)), giftBoxCreamMat), true, true);
  openTray.position.set(-0.20, 0.805, 0.06);
  openTray.rotation.y = 0.24;
  giftGroup.add(openTray);
  for (const ox of [-0.25, -0.15]) {
    const mini = addShadow(new THREE.Mesh(pumpBottleGeo, ox < -0.2 ? blushBottleMat : sageBottleMat), true, true);
    mini.position.set(ox, 0.825, 0.05);
    mini.scale.setScalar(0.56);
    giftGroup.add(mini);
  }

  // Gift Box 3: Scalp Care Travel Kit (Sage Linen Box with Brass Ribbon)
  const box3 = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.065, 0.16)), giftBoxSageMat), true, true);
  box3.position.set(-0.22, 0.815, -0.14);
  box3.rotation.y = -0.18;
  giftGroup.add(box3);
  const rib3 = new THREE.Mesh(track(new THREE.BoxGeometry(0.226, 0.07, 0.02)), sharedBrassMat);
  rib3.position.copy(box3.position);
  rib3.rotation.y = -0.18;
  giftGroup.add(rib3);

  const giftHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.95, 1.35, 0.65)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  giftHit.position.y = 0.68;
  giftHit.layers.enable(1);
  giftGroup.add(giftHit);
  interactives.push({
    id: 'retail-shelf',
    label: '洗護髮禮盒展示台',
    object: giftHit,
  });

  root.add(giftGroup);
  cameraOccluders.push(giftTop);
  colliders.push({ minX: 7.16, maxX: 8.08, minZ: 1.04, maxZ: 1.68 });

  // =========================================================================
  // 4. ROUND WOOD HAIR CARE TESTER TABLE (原木髮品試用台 at X = 6.45, Z = -0.25)
  // =========================================================================
  const testerGroup = new THREE.Group();
  testerGroup.position.set(6.45, floorY, -0.25);

  // Sculpted Lathe Pedestal + Rounded Tabletop
  const pedestalProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.22, 0.03),
    new THREE.Vector2(0.075, 0.08),
    new THREE.Vector2(0.062, 0.74),
    new THREE.Vector2(0.16, 0.78),
    new THREE.Vector2(0.0, 0.78),
  ];
  const pedestal = addShadow(new THREE.Mesh(track(new THREE.LatheGeometry(pedestalProfile, 26)), walnutMat), true, true);
  testerGroup.add(pedestal);

  const roundTop = addShadow(
    new THREE.Mesh(track(new THREE.CylinderGeometry(0.42, 0.40, 0.04, 32)), sharedTimberMat),
    true,
    true
  );
  roundTop.position.y = 0.80;
  testerGroup.add(roundTop);

  const tY = 0.82;

  // Walnut oil tasting tray + 3 Hair Oil Tester Dropper/Pump Bottles
  const testerTray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.016, 0.16)), walnutMat), true, true);
  testerTray.position.set(-0.08, tY + 0.008, 0.08);
  testerTray.rotation.y = 0.18;
  testerGroup.add(testerTray);

  const oilMats = [amberGlassMat, greenGlassMat, roseGlassMat];
  oilMats.forEach((mat, idx) => {
    const ox = -0.17 + idx * 0.095;
    const oz = 0.09 - idx * 0.018;
    const bottle = addShadow(new THREE.Mesh(pumpBottleGeo, mat), true, true);
    bottle.position.set(ox, tY + 0.016, oz);
    bottle.scale.setScalar(0.58);
    testerGroup.add(bottle);

    const dropperCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.011, 0.012, 0.025, 10)), sharedBrassMat);
    dropperCap.position.set(ox, tY + 0.15, oz);
    testerGroup.add(dropperCap);
  });

  // 3 High-Res Fragrance Scent Cards (Citrus Wood / White Tea / Sakura Berry)
  const scentKinds: Array<'citrus' | 'white-tea' | 'sakura'> = ['citrus', 'white-tea', 'sakura'];
  scentKinds.forEach((scent, idx) => {
    const cx = -0.14 + idx * 0.125;
    const cz = -0.14;
    const holder = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.016, 0.028)), sharedBrassMat);
    holder.position.set(cx, tY + 0.008, cz);
    testerGroup.add(holder);

    const cardTex = track(createFragranceCardTexture(scent, anisotropy));
    const card = addShadow(
      new THREE.Mesh(
        track(new THREE.BoxGeometry(0.085, 0.115, 0.005)),
        track(new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.50 }))
      ),
      true,
      true
    );
    card.position.set(cx, tY + 0.068, cz);
    card.rotation.x = -0.18;
    testerGroup.add(card);
  });

  // Antibacterial Wet Tissue Box
  const tissueBox = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.055, 0.09)), blushBottleMat), true, true);
  tissueBox.position.set(0.18, tY + 0.028, 0.14);
  tissueBox.rotation.y = -0.35;
  testerGroup.add(tissueBox);
  const tissueFlap = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.008, 0.032)), walnutMat);
  tissueFlap.position.set(0.18, tY + 0.058, 0.14);
  tissueFlap.rotation.y = -0.35;
  testerGroup.add(tissueFlap);

  // Tabletop Round Brass Swivel Vanity Mirror (小圓鏡)
  const mirrorStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.055, 0.014, 16)), sharedBrassMat);
  mirrorStand.position.set(0.22, tY + 0.007, -0.02);
  testerGroup.add(mirrorStand);
  const mirrorStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 10)), sharedBrassMat);
  mirrorStem.position.set(0.22, tY + 0.07, -0.02);
  testerGroup.add(mirrorStem);
  const mirrorRim = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.088, 0.088, 0.014, 24)), sharedBrassMat), true, true);
  mirrorRim.rotation.z = Math.PI / 2;
  mirrorRim.rotation.y = -0.45;
  mirrorRim.position.set(0.22, tY + 0.17, -0.02);
  testerGroup.add(mirrorRim);
  const mirrorFace = new THREE.Mesh(track(new THREE.CircleGeometry(0.078, 22)), mirrorGlassMat);
  mirrorFace.rotation.y = -Math.PI / 2 - 0.45;
  mirrorFace.position.set(0.212, tY + 0.17, -0.024);
  testerGroup.add(mirrorFace);

  // Woven Mini Tissue Disposal Basket
  const wasteBasket = addShadow(
    new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.040, 0.095, 16)), walnutMat),
    true,
    true
  );
  wasteBasket.position.set(0.03, tY + 0.048, 0.26);
  testerGroup.add(wasteBasket);

  const testerHit = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.48, 0.48, 1.25, 16)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  testerHit.position.y = 0.62;
  testerHit.layers.enable(1);
  testerGroup.add(testerHit);
  interactives.push({
    id: 'retail-shelf',
    label: '原木髮品試用台',
    object: testerHit,
  });

  root.add(testerGroup);
  colliders.push({ minX: 5.98, maxX: 6.92, minZ: -0.72, maxZ: 0.22 });

  // =========================================================================
  // 5. SALON PRODUCT CONSULTANT NPC (X = 7.56, Z = +0.46, facing -X)
  // =========================================================================
  const consultantGroup = new THREE.Group();
  consultantGroup.position.set(7.56, floorY, 0.46);
  consultantGroup.rotation.y = -Math.PI / 2;

  const skinMat = track(new THREE.MeshStandardMaterial({ color: '#efd1bd', roughness: 0.66 }));
  const vestMat = track(new THREE.MeshStandardMaterial({ color: '#56473d', roughness: 0.74 }));
  const blouseMat = track(new THREE.MeshStandardMaterial({ color: '#e6dfd4', roughness: 0.78 }));
  const cHairMat = track(new THREE.MeshStandardMaterial({ color: '#3b2820', roughness: 0.56 }));

  const legGeo = track(new THREE.CapsuleGeometry(0.054, 0.50, 6, 10));
  const legL = addShadow(new THREE.Mesh(legGeo, matteBlackMat), true, true);
  legL.position.set(-0.085, 0.36, 0);
  consultantGroup.add(legL);
  const legR = addShadow(new THREE.Mesh(legGeo, matteBlackMat), true, true);
  legR.position.set(0.085, 0.36, 0);
  consultantGroup.add(legR);

  const skirt = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.62, 16)), matteBlackMat), true, true);
  skirt.position.y = 0.58;
  consultantGroup.add(skirt);

  const blouse = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.14, 0.42, 16)), blouseMat), true, true);
  blouse.position.y = 1.04;
  consultantGroup.add(blouse);

  const vest = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.145, 0.15, 0.38, 16)), vestMat), true, true);
  vest.position.set(0, 1.02, -0.015);
  vest.scale.set(1.06, 1, 0.88);
  consultantGroup.add(vest);

  const badge = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.022, 0.01)), sharedBrassMat);
  badge.position.set(0.075, 1.13, 0.132);
  consultantGroup.add(badge);

  const armGeo = track(new THREE.CapsuleGeometry(0.042, 0.35, 6, 10));
  const armL = addShadow(new THREE.Mesh(armGeo, blouseMat), true, true);
  armL.position.set(-0.19, 0.98, 0.08);
  armL.rotation.set(-0.42, 0, 0.12);
  consultantGroup.add(armL);
  const armR = addShadow(new THREE.Mesh(armGeo, blouseMat), true, true);
  armR.position.set(0.19, 0.98, 0.08);
  armR.rotation.set(-0.42, 0, -0.12);
  consultantGroup.add(armR);

  const cHeadGroup = new THREE.Group();
  cHeadGroup.position.y = 1.43;
  const cHead = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.114, 18, 16)), skinMat), true, true);
  cHeadGroup.add(cHead);
  const cHair = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.124, 18, 14)), cHairMat), true, true);
  cHair.position.set(0, 0.02, -0.018);
  cHeadGroup.add(cHair);
  consultantGroup.add(cHeadGroup);

  root.add(consultantGroup);
  colliders.push({ minX: 7.30, maxX: 7.82, minZ: 0.20, maxZ: 0.72 });

  const retailPositions: THREE.Vector3[] = [
    new THREE.Vector3(7.35, floorY, -0.45),
    new THREE.Vector3(6.45, floorY, 0.42),
    new THREE.Vector3(7.25, floorY, 0.85),
  ];

  function update(elapsed: number) {
    cHeadGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.10;
    cHeadGroup.rotation.x = Math.sin(elapsed * 1.25) * 0.03;
    consultantGroup.position.y = floorY + Math.sin(elapsed * 1.95) * 0.004;
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    retailPositions,
    update,
    dispose,
  };
}
