import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import {
  createMagazineCoverTexture,
  createRubberMatTextures,
  createStitchedLeatherTextures,
} from './textures';
import { ColliderBox, InteractiveTarget } from './types';

export interface StylingStationsResult {
  stationPositions: THREE.Vector3[];
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildStylingStations(
  rig: EnvironmentRig,
  colliders: ColliderBox[],
  cameraOccluders: THREE.Object3D[],
  interactives: InteractiveTarget[],
  sharedTimberMat: THREE.MeshStandardMaterial,
  sharedDarkBronzeMat: THREE.MeshStandardMaterial,
  sharedBrassMat: THREE.MeshStandardMaterial
): StylingStationsResult {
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

  // --- Shared Block 3 PBR Materials ---
  const caramelLeatherTex = trackPBR(createStitchedLeatherTextures([140, 86, 54], anisotropy));
  const slateLeatherTex = trackPBR(createStitchedLeatherTextures([62, 66, 72], anisotropy));
  const rubberMatTex = trackPBR(createRubberMatTextures(anisotropy));

  const caramelLeatherMat = track(
    new THREE.MeshStandardMaterial({
      map: caramelLeatherTex.map,
      roughnessMap: caramelLeatherTex.roughnessMap,
      bumpMap: caramelLeatherTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.54,
      metalness: 0.05,
    })
  );

  const slateLeatherMat = track(
    new THREE.MeshStandardMaterial({
      map: slateLeatherTex.map,
      roughnessMap: slateLeatherTex.roughnessMap,
      bumpMap: slateLeatherTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.56,
      metalness: 0.06,
    })
  );

  const rubberFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: rubberMatTex.map,
      roughnessMap: rubberMatTex.roughnessMap,
      bumpMap: rubberMatTex.bumpMap,
      bumpScale: 0.014,
      roughness: 0.9,
      metalness: 0.02,
    })
  );

  const matteBlackMat = track(new THREE.MeshStandardMaterial({ color: '#222224', roughness: 0.42, metalness: 0.72 }));
  const brushedChromeMat = track(new THREE.MeshStandardMaterial({ color: '#cbd2d9', roughness: 0.24, metalness: 0.90 }));
  const stainlessSteelMat = track(new THREE.MeshStandardMaterial({ color: '#d7dde3', roughness: 0.18, metalness: 0.95 }));
  const mirrorGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#c7d2da',
      roughness: 0.08,
      metalness: 0.88,
    })
  );
  const mirrorHaloMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f5e8d3',
      emissive: new THREE.Color('#ffdca6'),
      emissiveIntensity: 0.22,
      roughness: 0.35,
    })
  );
  rig.registerEmissive({
    material: mirrorHaloMat,
    dayIntensity: 0.20,
    duskIntensity: 0.55,
    nightIntensity: 0.86, // keeps soft warm halo without blowing out mirrors
  });

  const capeCreamMat = track(new THREE.MeshStandardMaterial({ color: '#e6dfd3', roughness: 0.86, side: THREE.DoubleSide }));
  const capeCharcoalMat = track(new THREE.MeshStandardMaterial({ color: '#393d42', roughness: 0.86, side: THREE.DoubleSide }));
  const towelMat = track(new THREE.MeshStandardMaterial({ color: '#ebe6dc', roughness: 0.90 }));
  const amberGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#7c4c26',
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    })
  );
  const ceramicRoseMat = track(new THREE.MeshStandardMaterial({ color: '#c4868f', roughness: 0.28, metalness: 0.35 }));
  const magTex = track(createMagazineCoverTexture('CUT BOOK', 'SALON STYLE · NO.18', anisotropy));
  const magCoverMat = track(new THREE.MeshStandardMaterial({ map: magTex, roughness: 0.42 }));

  // =========================================================================
  // 1. CEILING WARM-WHITE TRACK LIGHTING RAIL (X = -6.7, Z = -6.8 to +0.8)
  // =========================================================================
  const trackRail = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.05, 8.2)), matteBlackMat),
    false,
    false
  );
  trackRail.position.set(-6.75, ceilingY - 0.05, -3.1);
  root.add(trackRail);

  const trackHeadGeo = track(new THREE.CylinderGeometry(0.048, 0.058, 0.16, 16));
  const stationZList = [0.35, -1.95, -4.25, -6.55];

  for (const sz of stationZList) {
    const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.012, 0.10, 8)), matteBlackMat);
    stem.position.set(-6.75, ceilingY - 0.12, sz);
    root.add(stem);

    const spotHead = new THREE.Mesh(trackHeadGeo, matteBlackMat);
    spotHead.position.set(-6.75, ceilingY - 0.21, sz);
    spotHead.rotation.z = -0.35;
    root.add(spotHead);

    // Gentle warm-white fill point light per booth
    const boothLight = new THREE.PointLight('#ffe9cc', 0.45, 5.2, 1.8);
    boothLight.position.set(-6.6, ceilingY - 0.38, sz);
    root.add(boothLight);
    rig.registerLight({
      light: boothLight,
      dayIntensity: 0.35,
      duskIntensity: 1.05,
      nightIntensity: 1.75,
    });
  }

  // =========================================================================
  // 2. 4 STYLING STATIONS: MIRROR, CONSOLE, BLOW-DRYER/IRONS, CHAIR & CART
  // =========================================================================
  const stationPositions: THREE.Vector3[] = [];
  const matGeo = track(new THREE.CylinderGeometry(0.64, 0.65, 0.014, 36));
  const bottleProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.042, 0.0),
    new THREE.Vector2(0.044, 0.12),
    new THREE.Vector2(0.020, 0.165),
    new THREE.Vector2(0.0, 0.165),
  ];
  const sprayBodyGeo = track(new THREE.LatheGeometry(bottleProfile, 16));

  stationZList.forEach((sz, idx) => {
    const isCaramel = idx % 2 === 0;
    const chairLeather = isCaramel ? caramelLeatherMat : slateLeatherMat;
    const capeMat = isCaramel ? capeCreamMat : capeCharcoalMat;

    stationPositions.push(new THREE.Vector3(-6.2, floorY, sz));

    // A) Anti-slip Circular Mat flush on floor
    const rubberMatMesh = addShadow(new THREE.Mesh(matGeo, rubberFloorMat), false, true);
    rubberMatMesh.position.set(-6.88, floorY + 0.007, sz);
    root.add(rubberMatMesh);

    // B) Wall-Mounted Wood & Matte-Black Metal Framed Mirror + Soft Backlit Halo
    const stationGroup = new THREE.Group();
    stationGroup.position.set(-8.34, floorY, sz);

    const woodBacking = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 2.35, 1.24)), sharedTimberMat),
      true,
      true
    );
    woodBacking.position.set(0.03, 1.52, 0);
    stationGroup.add(woodBacking);

    const mirrorFrame = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 1.72, 1.04)), matteBlackMat),
      true,
      true
    );
    mirrorFrame.position.set(0.08, 1.78, 0);
    stationGroup.add(mirrorFrame);

    // Frosted warm halo strip recessed inside frame
    const haloTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.035, 0.96)), mirrorHaloMat);
    haloTop.position.set(0.105, 2.58, 0);
    stationGroup.add(haloTop);
    const haloBot = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 0.035, 0.96)), mirrorHaloMat);
    haloBot.position.set(0.105, 0.98, 0);
    stationGroup.add(haloBot);
    const haloLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 1.62, 0.035)), mirrorHaloMat);
    haloLeft.position.set(0.105, 1.78, -0.47);
    stationGroup.add(haloLeft);
    const haloRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.02, 1.62, 0.035)), mirrorHaloMat);
    haloRight.position.set(0.105, 1.78, 0.47);
    stationGroup.add(haloRight);

    const mirrorPane = new THREE.Mesh(track(new THREE.PlaneGeometry(0.90, 1.56)), mirrorGlassMat);
    mirrorPane.rotation.y = Math.PI / 2;
    mirrorPane.position.set(0.112, 1.78, 0);
    stationGroup.add(mirrorPane);

    // C) Wooden Console Shelf + Power Outlet + Organizer Tray + Hand Mirror + Neck Brush + Magazine
    const consoleShelf = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.07, 1.24)), sharedTimberMat),
      true,
      true
    );
    consoleShelf.position.set(0.24, 0.78, 0);
    stationGroup.add(consoleShelf);

    const shelfBracketGeo = track(new THREE.BoxGeometry(0.34, 0.04, 0.04));
    for (const bz of [-0.46, 0.46]) {
      const bracket = addShadow(new THREE.Mesh(shelfBracketGeo, matteBlackMat), true, true);
      bracket.position.set(0.20, 0.72, bz);
      stationGroup.add(bracket);
    }

    // Power outlet faceplate on backsplash
    const outletPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.015, 0.11, 0.08)), towelMat);
    outletPlate.position.set(0.068, 0.90, -0.42);
    stationGroup.add(outletPlate);
    const slotGeo = track(new THREE.BoxGeometry(0.006, 0.02, 0.012));
    for (const oy of [0.875, 0.925]) {
      const slot = new THREE.Mesh(slotGeo, matteBlackMat);
      slot.position.set(0.076, oy, -0.42);
      stationGroup.add(slot);
    }

    // Wooden organizer tray
    const tray = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.022, 0.34)), sharedDarkBronzeMat), true, true);
    tray.position.set(0.24, 0.826, -0.26);
    stationGroup.add(tray);

    // Handheld back-view mirror on tray
    const handMirrorHead = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.075, 0.012, 18)), matteBlackMat);
    handMirrorHead.position.set(0.24, 0.844, -0.32);
    stationGroup.add(handMirrorHead);
    const handMirrorFace = new THREE.Mesh(track(new THREE.CircleGeometry(0.066, 18)), mirrorGlassMat);
    handMirrorFace.rotation.x = -Math.PI / 2;
    handMirrorFace.position.set(0.24, 0.851, -0.32);
    stationGroup.add(handMirrorFace);
    const handMirrorGrip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.015, 0.11, 10)), matteBlackMat);
    handMirrorGrip.rotation.x = Math.PI / 2;
    handMirrorGrip.position.set(0.24, 0.844, -0.21);
    stationGroup.add(handMirrorGrip);

    // Neck duster brush (wooden handle + soft bristle cone)
    const brushHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.022, 0.075, 12)), sharedTimberMat);
    brushHandle.position.set(0.24, 0.875, -0.14);
    stationGroup.add(brushHandle);
    const brushBristle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.020, 0.055, 14)), towelMat);
    brushBristle.position.set(0.24, 0.935, -0.14);
    stationGroup.add(brushBristle);

    // Styling magazine on console
    const consoleMag = addShadow(
      new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.012, 0.28)), [
        towelMat,
        towelMat,
        magCoverMat,
        towelMat,
        towelMat,
        towelMat,
      ]),
      true,
      true
    );
    consoleMag.position.set(0.24, 0.822, 0.30);
    consoleMag.rotation.y = 0.2;
    stationGroup.add(consoleMag);

    // D) Side Appliance Holster Rack: Negative-Ion Hair Dryer, Curling Iron & Straightener
    const sideRack = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.04, 0.34)), matteBlackMat), true, true);
    sideRack.position.set(0.26, 0.78, -0.68);
    stationGroup.add(sideRack);

    // Hair dryer (barrel, concentrator nozzle, handle, rear vent)
    const dryerGroup = new THREE.Group();
    dryerGroup.position.set(0.26, 0.84, -0.77);
    const dBarrel = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.042, 0.18, 16)), matteBlackMat), true, true);
    dBarrel.rotation.z = Math.PI / 2;
    dryerGroup.add(dBarrel);
    const dNozzle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.035, 0.055, 14)), sharedBrassMat);
    dNozzle.rotation.z = Math.PI / 2;
    dNozzle.position.x = 0.11;
    dryerGroup.add(dNozzle);
    const dHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.021, 0.14, 12)), matteBlackMat);
    dHandle.position.set(-0.02, -0.08, 0);
    dHandle.rotation.z = -0.22;
    dryerGroup.add(dHandle);
    stationGroup.add(dryerGroup);

    // Ceramic curling iron + Flat straightener resting vertically in holder rings
    const ringGeo = track(new THREE.TorusGeometry(0.028, 0.005, 8, 16));
    for (const rz of [-0.66, -0.57]) {
      const ring = new THREE.Mesh(ringGeo, brushedChromeMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0.26, 0.80, rz);
      stationGroup.add(ring);
    }

    // Ceramic Curling Iron
    const curlRod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 12)), ceramicRoseMat);
    curlRod.position.set(0.26, 0.80, -0.66);
    stationGroup.add(curlRod);
    const curlHandle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.019, 0.017, 0.11, 12)), matteBlackMat);
    curlHandle.position.set(0.26, 0.95, -0.66);
    stationGroup.add(curlHandle);

    // Hair Straightener (dual plate)
    const flatPlateA = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.24, 0.009)), matteBlackMat);
    flatPlateA.position.set(0.26, 0.82, -0.58);
    flatPlateA.rotation.x = 0.06;
    stationGroup.add(flatPlateA);
    const flatPlateB = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.24, 0.009)), ceramicRoseMat);
    flatPlateB.position.set(0.26, 0.82, -0.56);
    flatPlateB.rotation.x = -0.06;
    stationGroup.add(flatPlateB);

    root.add(stationGroup);

    // E) Hydraulic Leather Salon Chair (11-part composite + Draped Cape)
    const chairGroup = new THREE.Group();
    chairGroup.position.set(-6.88, floorY + 0.014, sz);
    chairGroup.rotation.y = -Math.PI / 2;

    const basePlate = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.31, 0.33, 0.035, 28)), brushedChromeMat), true, true);
    basePlate.position.y = 0.018;
    chairGroup.add(basePlate);

    const hydCylinder = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.055, 0.42, 16)), brushedChromeMat), true, true);
    hydCylinder.position.y = 0.24;
    chairGroup.add(hydCylinder);

    // Foot pump pedal lever
    const pumpBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.02, 0.26)), brushedChromeMat);
    pumpBar.position.set(0.15, 0.12, -0.18);
    pumpBar.rotation.y = 0.25;
    chairGroup.add(pumpBar);

    // U-shaped chrome footrest bar
    const footFront = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 12)), brushedChromeMat);
    footFront.rotation.z = Math.PI / 2;
    footFront.position.set(0, 0.20, 0.34);
    chairGroup.add(footFront);
    for (const fx of [-0.20, 0.20]) {
      const footSide = new THREE.Mesh(track(new THREE.CylinderGeometry(0.013, 0.013, 0.28, 10)), brushedChromeMat);
      footSide.rotation.x = Math.PI / 2;
      footSide.position.set(fx, 0.26, 0.22);
      footSide.rotation.x = Math.PI / 2 - 0.35;
      chairGroup.add(footSide);
    }

    // Stitched Leather Seat & Backrest
    const seatCushion = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.54, 0.12, 0.50)), chairLeather), true, true);
    seatCushion.position.y = 0.50;
    chairGroup.add(seatCushion);

    const backCushion = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.48, 0.11)), chairLeather), true, true);
    backCushion.position.set(0, 0.77, -0.22);
    backCushion.rotation.x = -0.10;
    chairGroup.add(backCushion);

    // Padded Armrests + Chrome Mounts
    const armPadGeo = track(new THREE.BoxGeometry(0.075, 0.06, 0.42));
    const armRiseGeo = track(new THREE.BoxGeometry(0.025, 0.18, 0.04));
    for (const ax of [-0.29, 0.29]) {
      const rise = addShadow(new THREE.Mesh(armRiseGeo, brushedChromeMat), true, true);
      rise.position.set(ax, 0.56, -0.04);
      chairGroup.add(rise);
      const pad = addShadow(new THREE.Mesh(armPadGeo, chairLeather), true, true);
      pad.position.set(ax, 0.66, 0.02);
      chairGroup.add(pad);
    }

    // Draped Haircut Cape folded neatly over the backrest
    const capeFold = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.36, 0.04)), capeMat), true, true);
    capeFold.position.set(0, 0.78, -0.29);
    capeFold.rotation.x = 0.05;
    chairGroup.add(capeFold);

    // Raycast hit proxy on chair
    const chairHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.8, 1.15, 0.8)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    chairHit.position.y = 0.58;
    chairHit.layers.enable(1);
    chairGroup.add(chairHit);
    interactives.push({
      id: 'styling-station',
      label: '剪髮造型鏡台',
      object: chairHit,
    });

    root.add(chairGroup);

    // F) Multi-Tier Wood & Matte-Black Stylist Tool Cart (ツールワゴン) beside each chair
    const cartGroup = new THREE.Group();
    cartGroup.position.set(-7.62, floorY, sz + 0.88);
    cartGroup.rotation.y = 0.16;

    // 4 Caster wheels + Matte-black tubular side uprights
    const wheelGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 12));
    const postGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 10));
    for (const [cx, cz] of [
      [-0.18, -0.14],
      [0.18, -0.14],
      [-0.18, 0.14],
      [0.18, 0.14],
    ]) {
      const wheel = new THREE.Mesh(wheelGeo, matteBlackMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(cx, 0.028, cz);
      cartGroup.add(wheel);

      const post = addShadow(new THREE.Mesh(postGeo, matteBlackMat), true, true);
      post.position.set(cx, 0.44, cz);
      cartGroup.add(post);
    }

    // 3 Wood Trays
    const trayGeo = track(new THREE.BoxGeometry(0.40, 0.028, 0.32));
    for (const ty of [0.16, 0.48, 0.81]) {
      const trayMesh = addShadow(new THREE.Mesh(trayGeo, sharedTimberMat), true, true);
      trayMesh.position.y = ty;
      cartGroup.add(trayMesh);
    }

    // Top Tray Tools: Stainless Straight & Thinning Shears, Combs, Clips, Amber Mist Bottle, Neck Paper
    const buildScissors = (sx: number, szLocal: number, rotY: number) => {
      const sc = new THREE.Group();
      sc.position.set(sx, 0.832, szLocal);
      sc.rotation.y = rotY;
      const bladeGeo = track(new THREE.BoxGeometry(0.01, 0.004, 0.11));
      const b1 = new THREE.Mesh(bladeGeo, stainlessSteelMat);
      b1.rotation.y = 0.16;
      sc.add(b1);
      const b2 = new THREE.Mesh(bladeGeo, stainlessSteelMat);
      b2.rotation.y = -0.16;
      sc.add(b2);
      const loopGeo = track(new THREE.TorusGeometry(0.013, 0.003, 6, 12));
      const l1 = new THREE.Mesh(loopGeo, stainlessSteelMat);
      l1.rotation.x = Math.PI / 2;
      l1.position.set(-0.015, 0, 0.068);
      sc.add(l1);
      const l2 = new THREE.Mesh(loopGeo, stainlessSteelMat);
      l2.rotation.x = Math.PI / 2;
      l2.position.set(0.015, 0, 0.068);
      sc.add(l2);
      return sc;
    };

    cartGroup.add(buildScissors(-0.11, 0.02, 0.15)); // Straight cutting shears
    cartGroup.add(buildScissors(-0.03, 0.04, -0.1)); // Thinning shears

    // Tail comb & vent comb
    const combBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.005, 0.16)), matteBlackMat);
    combBody.position.set(0.05, 0.83, 0.02);
    combBody.rotation.y = 0.25;
    cartGroup.add(combBody);

    // 3 Sectioning Duckbill Clips
    const clipGeo = track(new THREE.BoxGeometry(0.012, 0.01, 0.065));
    for (let c = 0; c < 3; c++) {
      const clip = new THREE.Mesh(clipGeo, brushedChromeMat);
      clip.position.set(-0.14 + c * 0.024, 0.832, -0.09);
      cartGroup.add(clip);
    }

    // Amber Glass Fine-Mist Spray Bottle (スプレイヤー)
    const sprayer = addShadow(new THREE.Mesh(sprayBodyGeo, amberGlassMat), true, true);
    sprayer.position.set(0.11, 0.824, -0.06);
    cartGroup.add(sprayer);
    const sprayerHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.035, 0.065)), matteBlackMat);
    sprayerHead.position.set(0.11, 1.005, -0.048);
    cartGroup.add(sprayerHead);

    // Neck strip paper roll
    const neckRoll = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.038, 0.065, 16)), towelMat), true, true);
    neckRoll.position.set(0.0, 0.858, -0.09);
    cartGroup.add(neckRoll);

    // Middle Tray: Folded Towels + Styling Wax Jar & Hairspray Canister
    const foldedTowelGeo = track(new THREE.BoxGeometry(0.18, 0.042, 0.22));
    const t1 = addShadow(new THREE.Mesh(foldedTowelGeo, towelMat), true, true);
    t1.position.set(-0.08, 0.515, 0);
    cartGroup.add(t1);
    const t2 = addShadow(new THREE.Mesh(foldedTowelGeo, towelMat), true, true);
    t2.position.set(-0.08, 0.56, 0);
    cartGroup.add(t2);

    const waxJar = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.038, 0.038, 0.048, 16)), sharedDarkBronzeMat), true, true);
    waxJar.position.set(0.10, 0.518, 0.05);
    cartGroup.add(waxJar);

    const sprayCan = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.026, 0.026, 0.18, 14)), ceramicRoseMat), true, true);
    sprayCan.position.set(0.11, 0.585, -0.06);
    cartGroup.add(sprayCan);

    // Cart hit proxy
    const cartHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.46, 1.05, 0.38)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    cartHit.position.y = 0.52;
    cartHit.layers.enable(1);
    cartGroup.add(cartHit);
    interactives.push({
      id: 'styling-station',
      label: '專業剪刀工具車',
      object: cartHit,
    });

    root.add(cartGroup);

    // Colliders keeping wide walking lane at X > -6.35
    colliders.push({ minX: -8.4, maxX: -6.45, minZ: sz - 0.58, maxZ: sz + 1.12 });
  });

  // =========================================================================
  // 3. HAIR STYLIST NPC WITH APRON & SCISSOR TOOL BELT (beside Station 2)
  // =========================================================================
  const stylistGroup = new THREE.Group();
  stylistGroup.position.set(-6.12, floorY, -2.35);
  stylistGroup.rotation.y = -Math.PI * 0.65;

  const skinMat = track(new THREE.MeshStandardMaterial({ color: '#e8c4ad', roughness: 0.68 }));
  const apronMat = track(new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.80 }));
  const shirtMat = track(new THREE.MeshStandardMaterial({ color: '#dcd7cf', roughness: 0.78 }));
  const beltMat = track(new THREE.MeshStandardMaterial({ color: '#5c3b25', roughness: 0.45 }));
  const stylistHairMat = track(new THREE.MeshStandardMaterial({ color: '#2d231d', roughness: 0.55 }));

  // Legs
  const sLegGeo = track(new THREE.CapsuleGeometry(0.06, 0.52, 6, 10));
  const sLegL = addShadow(new THREE.Mesh(sLegGeo, matteBlackMat), true, true);
  sLegL.position.set(-0.09, 0.38, 0);
  stylistGroup.add(sLegL);
  const sLegR = addShadow(new THREE.Mesh(sLegGeo, matteBlackMat), true, true);
  sLegR.position.set(0.09, 0.38, 0);
  stylistGroup.add(sLegR);

  // Shirt & Long Stylist Apron
  const sShirt = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.145, 0.14, 0.48, 16)), shirtMat), true, true);
  sShirt.position.y = 1.04;
  stylistGroup.add(sShirt);

  const sApron = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.155, 0.185, 0.74, 16)), apronMat), true, true);
  sApron.position.set(0, 0.78, 0.015);
  stylistGroup.add(sApron);

  // Leather Tool Holster Waist Belt
  const toolBelt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.165, 0.165, 0.045, 18)), beltMat);
  toolBelt.position.y = 0.88;
  stylistGroup.add(toolBelt);
  const holster = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.14, 0.04)), beltMat);
  holster.position.set(0.15, 0.80, 0.07);
  holster.rotation.z = 0.18;
  stylistGroup.add(holster);

  // Arms
  const sArmGeo = track(new THREE.CapsuleGeometry(0.044, 0.38, 6, 10));
  const sArmL = addShadow(new THREE.Mesh(sArmGeo, shirtMat), true, true);
  sArmL.position.set(-0.20, 1.02, 0.06);
  sArmL.rotation.set(-0.35, 0, 0.12);
  stylistGroup.add(sArmL);
  const sArmR = addShadow(new THREE.Mesh(sArmGeo, shirtMat), true, true);
  sArmR.position.set(0.20, 1.02, 0.09);
  sArmR.rotation.set(-0.48, 0, -0.14);
  stylistGroup.add(sArmR);

  // Head & Styled Hair
  const sHeadGroup = new THREE.Group();
  sHeadGroup.position.y = 1.46;
  const sHead = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.118, 18, 16)), skinMat), true, true);
  sHeadGroup.add(sHead);
  const sHair = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.128, 18, 14)), stylistHairMat), true, true);
  sHair.position.set(0, 0.025, -0.018);
  sHeadGroup.add(sHair);
  stylistGroup.add(sHeadGroup);

  root.add(stylistGroup);
  colliders.push({ minX: -6.38, maxX: -5.85, minZ: -2.62, maxZ: -2.08 });

  // Keep cameraOccluders param referenced if needed for future double-sided island dividers
  void cameraOccluders;

  function update(elapsed: number) {
    sHeadGroup.rotation.y = Math.sin(elapsed * 0.62) * 0.10;
    sHeadGroup.rotation.x = Math.sin(elapsed * 1.15) * 0.03;
    stylistGroup.position.y = floorY + Math.sin(elapsed * 1.9) * 0.004;
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    stationPositions,
    update,
    dispose,
  };
}
