import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import {
  createDarkQuartzTextures,
  createDarkSlateTileTextures,
  createDeveloperBottleLabelTexture,
  createDigitalDisplayReadoutTexture,
  createFashionColorWallTexture,
  createStitchedLeatherTextures,
  createWalnutGrainTextures,
} from './textures';
import { ColliderBox, InteractiveTarget } from './types';

export interface ColorMixingBarResult {
  colorPositions: THREE.Vector3[];
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function buildColorMixingBar(
  rig: EnvironmentRig,
  colliders: ColliderBox[],
  cameraOccluders: THREE.Object3D[],
  interactives: InteractiveTarget[],
  sharedTimberMat: THREE.MeshStandardMaterial,
  sharedDarkBronzeMat: THREE.MeshStandardMaterial,
  sharedBrassMat: THREE.MeshStandardMaterial
): ColorMixingBarResult {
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

  // --- Shared Block 5 PBR Materials ---
  const slateFloorTex = trackPBR(createDarkSlateTileTextures(anisotropy, 5, 3));
  const quartzTex = trackPBR(createDarkQuartzTextures(anisotropy, 2, 1));
  const walnutTex = trackPBR(createWalnutGrainTextures(anisotropy, 1, 1));
  const chairLeatherTex = trackPBR(createStitchedLeatherTextures([52, 54, 58], anisotropy));

  const slateFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: slateFloorTex.map,
      roughnessMap: slateFloorTex.roughnessMap,
      bumpMap: slateFloorTex.bumpMap,
      bumpScale: 0.016,
      roughness: 0.86,
      metalness: 0.03,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const quartzTopMat = track(
    new THREE.MeshStandardMaterial({
      map: quartzTex.map,
      roughnessMap: quartzTex.roughnessMap,
      bumpMap: quartzTex.bumpMap,
      bumpScale: 0.010,
      roughness: 0.36,
      metalness: 0.05,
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

  const chairLeatherMat = track(
    new THREE.MeshStandardMaterial({
      map: chairLeatherTex.map,
      roughnessMap: chairLeatherTex.roughnessMap,
      bumpMap: chairLeatherTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.54,
      metalness: 0.06,
    })
  );

  const matteBlackMat = track(new THREE.MeshStandardMaterial({ color: '#212326', roughness: 0.44, metalness: 0.72 }));
  const stainlessMat = track(new THREE.MeshStandardMaterial({ color: '#cfd6dc', roughness: 0.22, metalness: 0.92 }));
  const brushedAlumMat = track(new THREE.MeshStandardMaterial({ color: '#bfc5cb', roughness: 0.30, metalness: 0.85 }));
  const matteIvoryJugMat = track(new THREE.MeshStandardMaterial({ color: '#dcd5c8', roughness: 0.48, metalness: 0.02 }));
  const frostedCupMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#dce2e4',
      roughness: 0.42,
      metalness: 0.02,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
    })
  );
  const darkCapeMat = track(new THREE.MeshStandardMaterial({ color: '#2b2d31', roughness: 0.86, side: THREE.DoubleSide }));

  // =========================================================================
  // 1. STAIN-RESISTANT DARK SLATE FLOOR & THRESHOLD (X: -3.15..+2.75, Z: -7.85..-4.35)
  // =========================================================================
  const floorSlab = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(5.90, 0.016, 3.50)), slateFloorMat),
    false,
    true
  );
  floorSlab.position.set(-0.20, floorY + 0.008, -6.10);
  root.add(floorSlab);

  const trimWest = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.018, 3.50)), walnutMat), false, true);
  trimWest.position.set(-3.15, floorY + 0.009, -6.10);
  root.add(trimWest);

  const trimSouth = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(5.90, 0.018, 0.07)), walnutMat), false, true);
  trimSouth.position.set(-0.20, floorY + 0.009, -7.85);
  root.add(trimSouth);

  // =========================================================================
  // 2. COLOR TUBE RACK & HIGH-RES FASHION COLOR SWATCH WALL (Z = -4.31, X = 0.90)
  // =========================================================================
  const rackWallGroup = new THREE.Group();
  rackWallGroup.position.set(0.90, floorY, -4.31);

  // Walnut backing frame mounted cleanly to rear face of Reception Backdrop Wall
  const rackBackboard = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(2.74, 1.56, 0.06)), walnutMat),
    true,
    true
  );
  rackBackboard.position.set(0, 1.68, -0.02);
  rackWallGroup.add(rackBackboard);
  cameraOccluders.push(rackBackboard);

  // Multi-Grid Wood Color Tube Storage Cubby Rack (Left Wing: X_local = -1.26..+0.08)
  const cubbyWidth = 1.32;
  const cubbyHeight = 1.18;
  const cubbyCenterX = -0.60;
  const cubbyCenterY = 1.66;

  // Shelf planks & vertical dividers (5 cols x 4 rows)
  const plankGeo = track(new THREE.BoxGeometry(cubbyWidth, 0.025, 0.17));
  for (let row = 0; row <= 4; row++) {
    const py = cubbyCenterY - cubbyHeight / 2 + (row / 4) * cubbyHeight;
    const plank = addShadow(new THREE.Mesh(plankGeo, sharedTimberMat), true, true);
    plank.position.set(cubbyCenterX, py, -0.10);
    rackWallGroup.add(plank);
  }
  const dividerGeo = track(new THREE.BoxGeometry(0.025, cubbyHeight, 0.17));
  for (let col = 0; col <= 5; col++) {
    const px = cubbyCenterX - cubbyWidth / 2 + (col / 5) * cubbyWidth;
    const div = addShadow(new THREE.Mesh(dividerGeo, sharedTimberMat), true, true);
    div.position.set(px, cubbyCenterY, -0.10);
    rackWallGroup.add(div);
  }

  // Color-coded dye boxes & metallic crimp dye tubes arranged neatly by color family
  const rowColors = ['#7c8186', '#b8a28c', '#9d6e74', '#563c2d'];
  const dyeBoxGeo = track(new THREE.BoxGeometry(0.044, 0.15, 0.055));
  const dyeTubeGeo = track(new THREE.CylinderGeometry(0.015, 0.017, 0.135, 10));
  const tubeCapGeo = track(new THREE.CylinderGeometry(0.009, 0.011, 0.022, 8));

  rowColors.forEach((hex, rIdx) => {
    const boxMat = track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.46, metalness: 0.15 }));
    const tubeMat = track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.30, metalness: 0.62 }));
    const shelfTopY = cubbyCenterY - cubbyHeight / 2 + (rIdx / 4) * cubbyHeight + 0.014;

    for (let col = 0; col < 5; col++) {
      const cellCenterX = cubbyCenterX - cubbyWidth / 2 + ((col + 0.5) / 5) * cubbyWidth;
      // 2 color boxes + 1 standing dye tube per cubby
      for (let b = 0; b < 2; b++) {
        const box = new THREE.Mesh(dyeBoxGeo, boxMat);
        box.position.set(cellCenterX - 0.055 + b * 0.052, shelfTopY + 0.075, -0.10);
        rackWallGroup.add(box);
      }
      const tube = new THREE.Mesh(dyeTubeGeo, tubeMat);
      tube.position.set(cellCenterX + 0.058, shelfTopY + 0.068, -0.12);
      rackWallGroup.add(tube);

      const cap = new THREE.Mesh(tubeCapGeo, matteBlackMat);
      cap.position.set(cellCenterX + 0.058, shelfTopY + 0.145, -0.12);
      rackWallGroup.add(cap);
    }
  });

  // High-Resolution Fashion Color Swatch Wall & Tone Level Chart (Right Wing: X_local = +0.72)
  const chartTex = track(createFashionColorWallTexture(anisotropy));
  const chartMat = track(
    new THREE.MeshStandardMaterial({
      map: chartTex,
      emissiveMap: chartTex,
      emissive: new THREE.Color('#fff5e8'),
      emissiveIntensity: 0.08,
      roughness: 0.52,
    })
  );
  rig.registerEmissive({
    material: chartMat,
    dayIntensity: 0.06,
    duskIntensity: 0.18,
    nightIntensity: 0.28,
  });

  const chartFrame = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 1.18, 0.04)), sharedDarkBronzeMat),
    true,
    true
  );
  chartFrame.position.set(0.72, 1.66, -0.06);
  rackWallGroup.add(chartFrame);

  const chartPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(1.08, 1.10)), chartMat);
  chartPlane.position.set(0.72, 1.66, -0.082);
  chartPlane.rotation.y = Math.PI; // facing -Z into Color Mixing Zone
  rackWallGroup.add(chartPlane);

  root.add(rackWallGroup);

  // =========================================================================
  // 3. COLOR & PERM MIXING BAR, SINK, OVERHEAD CRI LIGHT & INSTRUMENTS (X = 0.90, Z = -5.62)
  // =========================================================================
  const barGroup = new THREE.Group();
  barGroup.position.set(0.90, floorY, -5.62);

  // Recessed toe-kick + warm wood cabinetry + stain-resistant dark quartz top
  const toeKick = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(2.50, 0.09, 0.56)), sharedDarkBronzeMat),
    true,
    true
  );
  toeKick.position.y = 0.045;
  barGroup.add(toeKick);

  const barCabinet = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(2.56, 0.79, 0.62)), sharedTimberMat),
    true,
    true
  );
  barCabinet.position.y = 0.485;
  barGroup.add(barCabinet);
  cameraOccluders.push(barCabinet);

  const quartzSlab = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(2.62, 0.05, 0.68)), quartzTopMat),
    true,
    true
  );
  quartzSlab.position.y = 0.905;
  barGroup.add(quartzSlab);

  // Built-in Small Stainless Steel Rinsing Sink (X_local = +0.92)
  const sinkRim = addShadow(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.014, 0.40)), stainlessMat),
    true,
    true
  );
  sinkRim.position.set(0.92, 0.935, 0);
  barGroup.add(sinkRim);

  const sinkBasin = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.016, 0.32)), matteBlackMat);
  sinkBasin.position.set(0.92, 0.937, 0);
  barGroup.add(sinkBasin);

  const drainCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.008, 14)), stainlessMat);
  drainCap.position.set(0.92, 0.945, 0);
  barGroup.add(drainCap);

  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.92, 0.94, 0.16),
    new THREE.Vector3(0.92, 1.15, 0.16),
    new THREE.Vector3(0.92, 1.22, 0.07),
    new THREE.Vector3(0.92, 1.14, 0.01),
  ]);
  const faucet = addShadow(new THREE.Mesh(track(new THREE.TubeGeometry(faucetCurve, 18, 0.012, 10, false)), stainlessMat), true, false);
  barGroup.add(faucet);

  // Soft High-CRI Linear Pendant Light above Mixing Bar
  const pendantGroup = new THREE.Group();
  pendantGroup.position.set(0, ceilingY - floorY - 0.58, 0);

  const pendantBar = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(2.28, 0.06, 0.10)), matteBlackMat), false, false);
  pendantGroup.add(pendantBar);

  for (const rx of [-0.95, 0.95]) {
    const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 8)), matteBlackMat);
    rod.position.set(rx, 0.30, 0);
    pendantGroup.add(rod);
  }

  const criLensMat = track(
    new THREE.MeshStandardMaterial({
      color: '#fff4e3',
      emissive: new THREE.Color('#ffdfba'),
      emissiveIntensity: 0.24,
      roughness: 0.35,
    })
  );
  rig.registerEmissive({
    material: criLensMat,
    dayIntensity: 0.20,
    duskIntensity: 0.45,
    nightIntensity: 0.65,
  });
  const criLens = new THREE.Mesh(track(new THREE.BoxGeometry(2.18, 0.015, 0.07)), criLensMat);
  criLens.position.y = -0.032;
  pendantGroup.add(criLens);

  for (const lx of [-0.65, 0.65]) {
    const criLight = new THREE.PointLight('#ffecd6', 0.45, 5.2, 1.75);
    criLight.position.set(lx, -0.18, 0);
    pendantGroup.add(criLight);
    rig.registerLight({
      light: criLight,
      dayIntensity: 0.45,
      duskIntensity: 0.90,
      nightIntensity: 1.35,
    });
  }
  barGroup.add(pendantGroup);

  // --- Countertop Color & Perm Mixing Instruments (Y = 0.93) ---
  const topY = 0.93;

  // 1) Precision Digital Electronic Scale displaying 45.0g (X_local = -0.15)
  const scaleGroup = new THREE.Group();
  scaleGroup.position.set(-0.15, topY, -0.04);

  const scaleBody = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.20, 0.028, 0.24)), matteBlackMat), true, true);
  scaleBody.position.y = 0.014;
  scaleGroup.add(scaleBody);

  const scalePlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.008, 0.15)), stainlessMat);
  scalePlate.position.set(0, 0.031, 0.03);
  scaleGroup.add(scalePlate);

  const scaleTex = track(createDigitalDisplayReadoutTexture('PRECISION SCALE', '45.0g', '色膏計量 · TARE ON', '#86d1c6', anisotropy));
  const scaleLcdMat = track(
    new THREE.MeshStandardMaterial({
      map: scaleTex,
      emissiveMap: scaleTex,
      emissive: new THREE.Color('#a6e4dc'),
      emissiveIntensity: 0.34,
      roughness: 0.25,
    })
  );
  const scaleScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.14, 0.055)), scaleLcdMat);
  scaleScreen.position.set(0, 0.029, -0.075);
  scaleScreen.rotation.x = -Math.PI / 2 + 0.16;
  scaleScreen.rotation.z = Math.PI;
  scaleGroup.add(scaleScreen);

  // Graduated Color Mixing Bowl sitting on scale pad
  const bowlProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.048, 0.0),
    new THREE.Vector2(0.070, 0.068),
    new THREE.Vector2(0.075, 0.076),
    new THREE.Vector2(0.068, 0.076),
    new THREE.Vector2(0.062, 0.066),
    new THREE.Vector2(0.044, 0.008),
    new THREE.Vector2(0.0, 0.008),
  ];
  const bowlGeo = track(new THREE.LatheGeometry(bowlProfile, 22));
  const scaleBowl = addShadow(new THREE.Mesh(bowlGeo, frostedCupMat), true, true);
  scaleBowl.position.set(0, 0.036, 0.03);
  scaleGroup.add(scaleBowl);

  // Mixed milk-tea dye cream inside the bowl
  const dyeCream = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.056, 0.045, 0.018, 18)),
    track(new THREE.MeshStandardMaterial({ color: '#9c7d66', roughness: 0.35 }))
  );
  dyeCream.position.set(0, 0.058, 0.03);
  scaleGroup.add(dyeCream);
  barGroup.add(scaleGroup);

  // 2) Second Mixing Bowl (Matte Black) + Wide & Narrow Tint Brushes (ハケ) (X_local = -0.52)
  const blackBowl = addShadow(new THREE.Mesh(bowlGeo, matteBlackMat), true, true);
  blackBowl.position.set(-0.52, topY, -0.02);
  barGroup.add(blackBowl);

  const addTintBrush = (bx: number, bz: number, width: number, rotY: number) => {
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, topY + 0.008, bz);
    bGrp.rotation.y = rotY;
    const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.012, 0.008, 0.16)), matteBlackMat);
    bGrp.add(handle);
    const ferrule = new THREE.Mesh(track(new THREE.BoxGeometry(width, 0.010, 0.022)), brushedAlumMat);
    ferrule.position.z = -0.088;
    bGrp.add(ferrule);
    const bristles = new THREE.Mesh(
      track(new THREE.BoxGeometry(width, 0.006, 0.036)),
      track(new THREE.MeshStandardMaterial({ color: '#c4b8a6', roughness: 0.78 }))
    );
    bristles.position.z = -0.115;
    bGrp.add(bristles);
    barGroup.add(bGrp);
  };
  addTintBrush(-0.68, -0.02, 0.048, 0.15); // Wide brush
  addTintBrush(-0.76, 0.02, 0.026, -0.12); // Narrow detail brush

  // 3) Chrome Tube Squeezer Key & 2 Large Peroxide Developer Bottles (X_local = -1.02)
  const squeezerRoller = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.010, 0.010, 0.09, 12)), stainlessMat), true, true);
  squeezerRoller.rotation.z = Math.PI / 2;
  squeezerRoller.position.set(-0.92, topY + 0.012, -0.14);
  barGroup.add(squeezerRoller);

  const devProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.048, 0.0),
    new THREE.Vector2(0.050, 0.22),
    new THREE.Vector2(0.022, 0.265),
    new THREE.Vector2(0.022, 0.29),
    new THREE.Vector2(0.0, 0.29),
  ];
  const devGeo = track(new THREE.LatheGeometry(devProfile, 18));
  const label6Tex = track(createDeveloperBottleLabelTexture('6%', anisotropy));
  const label3Tex = track(createDeveloperBottleLabelTexture('3%', anisotropy));

  const addDeveloperBottle = (bx: number, bz: number, tex: THREE.Texture) => {
    const g = new THREE.Group();
    g.position.set(bx, topY, bz);
    const jug = addShadow(new THREE.Mesh(devGeo, matteIvoryJugMat), true, true);
    g.add(jug);
    const lbl = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.051, 0.051, 0.12, 18, 1, true)),
      track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.52 }))
    );
    lbl.position.y = 0.12;
    lbl.rotation.y = Math.PI / 2;
    g.add(lbl);
    const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.032, 14)), matteBlackMat);
    cap.position.y = 0.285;
    g.add(cap);
    barGroup.add(g);
  };
  addDeveloperBottle(-1.12, 0.12, label6Tex);
  addDeveloperBottle(-0.98, 0.16, label3Tex);

  // 4) Protective Ear Covers, Pop-Up Foil Box, Cold Perm Rod Caddy, Rubber Bands & Digital Timer 15:00 (X_local = +0.20..+0.60)
  // Protective Ear Covers
  const earCoverGeo = track(new THREE.TorusGeometry(0.022, 0.008, 8, 14, Math.PI * 1.35));
  for (let e = 0; e < 2; e++) {
    const ear = new THREE.Mesh(earCoverGeo, matteBlackMat);
    ear.rotation.x = Math.PI / 2;
    ear.position.set(0.14 + e * 0.055, topY + 0.01, -0.16);
    barGroup.add(ear);
  }

  // Salon Pop-Up Foil Dispenser Box (ホイル)
  const foilBox = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.075, 0.12)), matteBlackMat), true, true);
  foilBox.position.set(0.26, topY + 0.038, 0.08);
  barGroup.add(foilBox);
  const foilSheet = new THREE.Mesh(track(new THREE.PlaneGeometry(0.14, 0.055)), brushedAlumMat);
  foilSheet.position.set(0.26, topY + 0.088, 0.08);
  foilSheet.rotation.x = 0.38;
  barGroup.add(foilSheet);

  // Cold Perm Rod Caddy + Color-Coded Rods + Rubber Bands
  const rodCup = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.052, 0.048, 0.12, 16)), frostedCupMat), true, true);
  rodCup.position.set(0.50, topY + 0.06, 0.08);
  barGroup.add(rodCup);

  const rodColors = ['#c9878e', '#7c9eb2', '#c8aa74', '#869c7f'];
  const permRodGeo = track(new THREE.CylinderGeometry(0.009, 0.009, 0.13, 10));
  for (let r = 0; r < 6; r++) {
    const angle = (r / 6) * Math.PI * 2;
    const rod = new THREE.Mesh(
      permRodGeo,
      track(new THREE.MeshStandardMaterial({ color: rodColors[r % rodColors.length], roughness: 0.45 }))
    );
    rod.position.set(0.50 + Math.cos(angle) * 0.022, topY + 0.085, 0.08 + Math.sin(angle) * 0.022);
    rod.rotation.z = (r % 2 === 0 ? 1 : -1) * 0.14;
    barGroup.add(rod);
  }
  const rubberBandRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.024, 0.005, 8, 16)),
    track(new THREE.MeshStandardMaterial({ color: '#c4a468', roughness: 0.72 }))
  );
  rubberBandRing.rotation.x = Math.PI / 2;
  rubberBandRing.position.set(0.50, topY + 0.006, -0.06);
  barGroup.add(rubberBandRing);

  // Digital Countdown Timer (15:00)
  const timerTex = track(createDigitalDisplayReadoutTexture('PROCESSING TIMER', '15:00', '加温・放置計時中', '#e49aa5', anisotropy));
  const timerMat = track(
    new THREE.MeshStandardMaterial({
      map: timerTex,
      emissiveMap: timerTex,
      emissive: new THREE.Color('#f4bcc5'),
      emissiveIntensity: 0.34,
      roughness: 0.26,
    })
  );
  const timerStand = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.085, 0.032)), matteBlackMat), true, true);
  timerStand.position.set(0.32, topY + 0.044, -0.15);
  timerStand.rotation.x = 0.28;
  barGroup.add(timerStand);
  const timerFace = new THREE.Mesh(track(new THREE.PlaneGeometry(0.096, 0.056)), timerMat);
  timerFace.position.set(0.32, topY + 0.048, -0.168);
  timerFace.rotation.y = Math.PI;
  timerFace.rotation.x = -0.28;
  barGroup.add(timerFace);

  // Bar interactive hit proxy
  const barHitProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.68, 1.85, 0.90)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  barHitProxy.position.set(0, 0.95, 0);
  barHitProxy.layers.enable(1);
  barGroup.add(barHitProxy);
  interactives.push({
    id: 'color-bar',
    label: '染燙調配吧台與染膏色卡架',
    object: barHitProxy,
  });

  root.add(barGroup);
  colliders.push({ minX: -0.45, maxX: 2.25, minZ: -6.02, maxZ: -5.22 });

  // =========================================================================
  // 4. COLOR & PERM TECHNICIAN NPC MIXING DYE BEHIND THE BAR (X = 0.62, Z = -4.88)
  // =========================================================================
  const techGroup = new THREE.Group();
  techGroup.position.set(0.62, floorY, -4.88);
  techGroup.rotation.y = Math.PI; // facing -Z toward mixing bowls & scale

  const skinMat = track(new THREE.MeshStandardMaterial({ color: '#e6c2aa', roughness: 0.68 }));
  const smockMat = track(new THREE.MeshStandardMaterial({ color: '#27292c', roughness: 0.78 }));
  const gloveMat = track(new THREE.MeshStandardMaterial({ color: '#1b1d20', roughness: 0.42 }));
  const techHairMat = track(new THREE.MeshStandardMaterial({ color: '#423229', roughness: 0.56 }));

  const tLegGeo = track(new THREE.CapsuleGeometry(0.056, 0.50, 6, 10));
  const tLegL = addShadow(new THREE.Mesh(tLegGeo, matteBlackMat), true, true);
  tLegL.position.set(-0.085, 0.36, 0);
  techGroup.add(tLegL);
  const tLegR = addShadow(new THREE.Mesh(tLegGeo, matteBlackMat), true, true);
  tLegR.position.set(0.085, 0.36, 0);
  techGroup.add(tLegR);

  const tTorso = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.142, 0.16, 0.62, 16)), smockMat), true, true);
  tTorso.position.y = 0.94;
  techGroup.add(tTorso);

  const techBadge = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, 0.022, 0.01)), sharedBrassMat);
  techBadge.position.set(0.075, 1.15, 0.145);
  techGroup.add(techBadge);

  const tArmGeo = track(new THREE.CapsuleGeometry(0.042, 0.35, 6, 10));
  const tArmL = addShadow(new THREE.Mesh(tArmGeo, smockMat), true, true);
  tArmL.position.set(-0.19, 1.02, 0.11);
  tArmL.rotation.set(-0.68, 0, 0.14);
  techGroup.add(tArmL);

  const tArmR = addShadow(new THREE.Mesh(tArmGeo, smockMat), true, true);
  tArmR.position.set(0.19, 1.02, 0.12);
  tArmR.rotation.set(-0.75, 0, -0.14);
  techGroup.add(tArmR);

  // Nitrile gloved hands holding a mixing brush near the bowl
  const gloveGeo = track(new THREE.SphereGeometry(0.044, 10, 10));
  const gloveL = new THREE.Mesh(gloveGeo, gloveMat);
  gloveL.position.set(-0.14, 0.90, 0.26);
  techGroup.add(gloveL);
  const gloveR = new THREE.Mesh(gloveGeo, gloveMat);
  gloveR.position.set(0.12, 0.92, 0.27);
  techGroup.add(gloveR);

  const tHeadGroup = new THREE.Group();
  tHeadGroup.position.y = 1.44;
  const tHead = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.115, 18, 16)), skinMat), true, true);
  tHeadGroup.add(tHead);
  const tHair = addShadow(new THREE.Mesh(track(new THREE.SphereGeometry(0.124, 18, 14)), techHairMat), true, true);
  tHair.position.set(0, 0.025, -0.016);
  tHeadGroup.add(tHair);
  techGroup.add(tHeadGroup);

  root.add(techGroup);
  colliders.push({ minX: 0.34, maxX: 0.90, minZ: -5.12, maxZ: -4.60 });

  // =========================================================================
  // 5. 2 COLOR/PERM CHAIRS & ROTATING-RING INFRARED PROCESSOR (ローラーボール)
  // =========================================================================
  const permChairZ = [-5.45, -6.95];
  permChairZ.forEach((cz) => {
    const chair = new THREE.Group();
    chair.position.set(-2.05, floorY, cz);
    chair.rotation.y = Math.PI / 2; // facing +X toward the Color Mixing Bar

    const baseDisc = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.30, 0.036, 24)), matteBlackMat), true, true);
    baseDisc.position.y = 0.018;
    chair.add(baseDisc);

    const stem = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.052, 0.42, 16)), stainlessMat), true, true);
    stem.position.y = 0.23;
    chair.add(stem);

    const seat = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.11, 0.50)), chairLeatherMat), true, true);
    seat.position.y = 0.48;
    chair.add(seat);

    const back = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.50, 0.44, 0.11)), chairLeatherMat), true, true);
    back.position.set(0, 0.72, -0.22);
    back.rotation.x = -0.14;
    chair.add(back);

    const armGeo = track(new THREE.BoxGeometry(0.07, 0.06, 0.42));
    for (const ax of [-0.28, 0.28]) {
      const arm = addShadow(new THREE.Mesh(armGeo, chairLeatherMat), true, true);
      arm.position.set(ax, 0.64, -0.02);
      chair.add(arm);
    }

    const footrest = new THREE.Mesh(track(new THREE.TorusGeometry(0.18, 0.012, 10, 22, Math.PI)), stainlessMat);
    footrest.position.set(0, 0.18, 0.24);
    footrest.rotation.x = Math.PI / 2;
    chair.add(footrest);

    // Protective dark dye cape draped over chair back
    const cape = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.44, 0.02)), darkCapeMat), true, true);
    cape.position.set(0, 0.72, -0.285);
    cape.rotation.x = -0.14;
    chair.add(cape);

    const chairHit = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.75, 1.25, 0.75)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    chairHit.position.y = 0.62;
    chairHit.layers.enable(1);
    chair.add(chairHit);
    interactives.push({
      id: 'color-bar',
      label: '染燙專用座椅',
      object: chairHit,
    });

    root.add(chair);
  });

  // --- Rotating-Ring Far-Infrared Processor (ローラーボール・加温促進機) behind Chair 1 ---
  const heaterGroup = new THREE.Group();
  heaterGroup.position.set(-2.74, floorY, -5.45);

  const hHub = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, 0.08, 14)), matteBlackMat), true, true);
  hHub.position.y = 0.07;
  heaterGroup.add(hHub);

  const hLegGeo = track(new THREE.BoxGeometry(0.24, 0.024, 0.034));
  const hWheelGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(hLegGeo, matteBlackMat);
    leg.position.set(Math.cos(a) * 0.12, 0.055, Math.sin(a) * 0.12);
    leg.rotation.y = -a;
    heaterGroup.add(leg);
    const wheel = new THREE.Mesh(hWheelGeo, stainlessMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(Math.cos(a) * 0.22, 0.022, Math.sin(a) * 0.22);
    heaterGroup.add(wheel);
  }

  const hColumn = addShadow(new THREE.Mesh(track(new THREE.CylinderGeometry(0.036, 0.044, 1.32, 16)), matteBlackMat), true, true);
  hColumn.position.y = 0.72;
  heaterGroup.add(hColumn);

  // Digital Temperature Control Panel (55°C COLOR HEAT)
  const heaterTex = track(createDigitalDisplayReadoutTexture('INFRARED PROCESSOR', '55°C', '遠紅外線護色加温中', '#f08268', anisotropy));
  const heaterScreenMat = track(
    new THREE.MeshStandardMaterial({
      map: heaterTex,
      emissiveMap: heaterTex,
      emissive: new THREE.Color('#f08268'),
      emissiveIntensity: 0.36,
      roughness: 0.26,
    })
  );
  const hPanelBox = addShadow(new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.10, 0.20)), matteBlackMat), true, true);
  hPanelBox.position.set(0.05, 1.18, 0);
  heaterGroup.add(hPanelBox);

  const hPanelFace = new THREE.Mesh(track(new THREE.PlaneGeometry(0.18, 0.088)), heaterScreenMat);
  hPanelFace.position.set(0.122, 1.18, 0);
  hPanelFace.rotation.y = Math.PI / 2;
  heaterGroup.add(hPanelFace);

  // Articulated Overhead Arm extending toward Chair 1 head position (+X = +0.62)
  const hArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.36, 0),
    new THREE.Vector3(0.18, 1.68, 0),
    new THREE.Vector3(0.62, 1.56, 0),
  ]);
  const hArm = addShadow(new THREE.Mesh(track(new THREE.TubeGeometry(hArmCurve, 18, 0.022, 10, false)), stainlessMat), true, true);
  heaterGroup.add(hArm);

  // Rotating Infrared Halo Ring Assembly centered above Chair 1
  const haloPivot = new THREE.Group();
  haloPivot.position.set(0.66, 1.48, 0);
  haloPivot.rotation.z = -0.32;

  const haloOuterRing = addShadow(new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.028, 14, 32)), matteBlackMat), true, false);
  haloOuterRing.rotation.x = Math.PI / 2;
  haloPivot.add(haloOuterRing);

  const irEmitterMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d9664c',
      emissive: new THREE.Color('#e0583e'),
      emissiveIntensity: 0.45,
      roughness: 0.28,
    })
  );
  rig.registerEmissive({
    material: irEmitterMat,
    dayIntensity: 0.35,
    duskIntensity: 0.50,
    nightIntensity: 0.65,
  });

  const irInnerArc = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.014, 12, 28)), irEmitterMat);
  irInnerArc.rotation.x = Math.PI / 2;
  haloPivot.add(irInnerArc);

  const crossBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.025, 0.04)), matteBlackMat);
  haloPivot.add(crossBridge);

  heaterGroup.add(haloPivot);

  const heaterHit = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.95, 1.75, 0.65)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  heaterHit.position.set(0.32, 0.88, 0);
  heaterHit.layers.enable(1);
  heaterGroup.add(heaterHit);
  interactives.push({
    id: 'color-bar',
    label: '遠紅外線染燙加熱儀',
    object: heaterHit,
  });

  root.add(heaterGroup);

  // Chair 1 + Infrared Processor collider & Chair 2 collider
  colliders.push({ minX: -2.98, maxX: -1.65, minZ: -5.88, maxZ: -5.02 });
  colliders.push({ minX: -2.45, maxX: -1.65, minZ: -7.38, maxZ: -6.52 });

  const colorPositions: THREE.Vector3[] = [
    new THREE.Vector3(-0.95, floorY, -6.15),
    new THREE.Vector3(0.85, floorY, -6.48),
    new THREE.Vector3(-1.35, floorY, -5.45),
  ];

  function update(elapsed: number) {
    // Rotating rollerball infrared ring above Chair 1
    haloPivot.rotation.y = elapsed * 0.72;

    // Gentle technician mixing & breathing idle
    tHeadGroup.rotation.y = Math.sin(elapsed * 0.58) * 0.12;
    tHeadGroup.rotation.x = Math.sin(elapsed * 1.1) * 0.04;
    tArmR.rotation.z = -0.14 + Math.sin(elapsed * 2.4) * 0.06;
    techGroup.position.y = floorY + Math.sin(elapsed * 1.8) * 0.004;
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    colorPositions,
    update,
    dispose,
  };
}
