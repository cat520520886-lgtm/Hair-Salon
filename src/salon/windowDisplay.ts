import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import { createBottleLabelTexture, createRecommendationBoardTexture } from './textures';
import { ColliderBox, InteractiveTarget } from './types';

export interface WindowDisplayResult {
  recommendWorldPos: THREE.Vector3;
  dispose: () => void;
}

export function buildWindowDisplay(
  rig: EnvironmentRig,
  colliders: ColliderBox[],
  interactives: InteractiveTarget[]
): WindowDisplayResult {
  const { scene, renderer } = rig;
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  scene.add(root);

  const floorY = 0.12;
  const oakMat = track(new THREE.MeshStandardMaterial({ color: '#9c6e46', roughness: 0.56, metalness: 0.04 }));
  const travertineMat = track(new THREE.MeshStandardMaterial({ color: '#ded6c8', roughness: 0.78, metalness: 0.02 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: '#c8a567', roughness: 0.22, metalness: 0.9 }));
  const darkWoodMat = track(new THREE.MeshStandardMaterial({ color: '#3b2b22', roughness: 0.5, metalness: 0.06 }));

  // =========================================================================
  // 1. WINDOW DISPLAY SHOWCASE PEDESTAL (Right Storefront Window, Z = +1.25)
  // =========================================================================
  const showcaseGroup = new THREE.Group();
  showcaseGroup.position.set(4.6, floorY, 1.25);

  const plinthBase = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.48, 0.88)), oakMat);
  plinthBase.position.y = 0.24;
  plinthBase.castShadow = true;
  plinthBase.receiveShadow = true;
  showcaseGroup.add(plinthBase);

  const travertineSlab = new THREE.Mesh(track(new THREE.BoxGeometry(4.48, 0.06, 0.94)), travertineMat);
  travertineSlab.position.y = 0.51;
  travertineSlab.castShadow = true;
  travertineSlab.receiveShadow = true;
  showcaseGroup.add(travertineSlab);

  // Upper riser shelf for layered product display
  const riserBlock = new THREE.Mesh(track(new THREE.BoxGeometry(2.15, 0.20, 0.44)), oakMat);
  riserBlock.position.set(0.85, 0.64, -0.08);
  riserBlock.castShadow = true;
  riserBlock.receiveShadow = true;
  showcaseGroup.add(riserBlock);

  // =========================================================================
  // 2. LATHE-SCULPTED HAIR CARE BOTTLES (Shampoo, Treatment, Scalp Serum)
  // =========================================================================
  const bottleProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.068, 0.0),
    new THREE.Vector2(0.072, 0.02),
    new THREE.Vector2(0.072, 0.20),
    new THREE.Vector2(0.036, 0.26),
    new THREE.Vector2(0.028, 0.30),
    new THREE.Vector2(0.0, 0.30),
  ];
  const bottleGeo = track(new THREE.LatheGeometry(bottleProfile, 24));
  bottleGeo.computeVertexNormals();

  const labelGeo = track(new THREE.CylinderGeometry(0.074, 0.074, 0.14, 24, 1, true, -Math.PI * 0.42, Math.PI * 0.84));
  const collarGeo = track(new THREE.CylinderGeometry(0.031, 0.031, 0.035, 16));
  const stemGeo = track(new THREE.CylinderGeometry(0.011, 0.011, 0.045, 12));
  const nozzleGeo = track(new THREE.BoxGeometry(0.018, 0.014, 0.055));

  const bottleConfigs = [
    {
      x: 0.12,
      y: 0.74,
      z: -0.08,
      scale: 1.08,
      bodyColor: '#d998a3',
      roughness: 0.22,
      brand: 'さくら',
      type: 'SHAMPOO',
      accent: '#d67f8e',
    },
    {
      x: 0.48,
      y: 0.74,
      z: -0.06,
      scale: 1.0,
      bodyColor: '#8d6442',
      roughness: 0.16,
      brand: 'さくら',
      type: 'TREATMENT',
      accent: '#b88656',
    },
    {
      x: 0.85,
      y: 0.74,
      z: -0.10,
      scale: 0.92,
      bodyColor: '#7b947f',
      roughness: 0.28,
      brand: 'さくら',
      type: 'HEAD SPA OIL',
      accent: '#68856d',
    },
    {
      x: 1.24,
      y: 0.74,
      z: -0.07,
      scale: 1.02,
      bodyColor: '#dfd3c3',
      roughness: 0.34,
      brand: 'さくら',
      type: 'REPAIR MASK',
      accent: '#9c7863',
    },
    {
      x: 1.58,
      y: 0.74,
      z: -0.09,
      scale: 0.86,
      bodyColor: '#7d5039',
      roughness: 0.15,
      brand: 'さくら',
      type: 'ESSENCE',
      accent: '#c89b6e',
    },
    // Front lower tier hero trio
    {
      x: 0.34,
      y: 0.54,
      z: 0.22,
      scale: 0.95,
      bodyColor: '#e4b3bc',
      roughness: 0.2,
      brand: 'さくら',
      type: 'MIST',
      accent: '#d67f8e',
    },
    {
      x: 0.96,
      y: 0.54,
      z: 0.24,
      scale: 1.05,
      bodyColor: '#805a3c',
      roughness: 0.16,
      brand: 'さくら',
      type: 'ELIXIR',
      accent: '#c49662',
    },
  ];

  for (const cfg of bottleConfigs) {
    const bGroup = new THREE.Group();
    bGroup.position.set(cfg.x, cfg.y, cfg.z);
    bGroup.scale.setScalar(cfg.scale);

    const bodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: cfg.bodyColor,
        roughness: cfg.roughness,
        metalness: 0.04,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      })
    );
    const body = new THREE.Mesh(bottleGeo, bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    bGroup.add(body);

    const labelTex = track(createBottleLabelTexture(cfg.brand, cfg.type, cfg.accent, anisotropy));
    const labelMat = track(
      new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.72,
        metalness: 0.0,
      })
    );
    const label = new THREE.Mesh(labelGeo, labelMat);
    label.position.y = 0.11;
    bGroup.add(label);

    const collar = new THREE.Mesh(collarGeo, brassMat);
    collar.position.y = 0.31;
    bGroup.add(collar);

    const stem = new THREE.Mesh(stemGeo, brassMat);
    stem.position.y = 0.345;
    bGroup.add(stem);

    const nozzle = new THREE.Mesh(nozzleGeo, brassMat);
    nozzle.position.set(0, 0.365, 0.02);
    bGroup.add(nozzle);

    showcaseGroup.add(bGroup);
  }

  // =========================================================================
  // 3. WINDOW RECOMMENDATION STAND (本日のヘアスタイル＆ヘッドスパおすすめ)
  // =========================================================================
  const recTex = track(createRecommendationBoardTexture(anisotropy));
  const recFaceMat = track(
    new THREE.MeshStandardMaterial({
      map: recTex,
      emissiveMap: recTex,
      emissive: new THREE.Color('#fff5e6'),
      emissiveIntensity: 0.08,
      roughness: 0.45,
    })
  );
  rig.registerEmissive({
    material: recFaceMat,
    dayIntensity: 0.08,
    duskIntensity: 0.42,
    nightIntensity: 0.78,
  });

  const buildEaselSign = (width: number, height: number): THREE.Group => {
    const easel = new THREE.Group();

    const boardFrame = new THREE.Mesh(track(new THREE.BoxGeometry(width + 0.07, height + 0.07, 0.04)), darkWoodMat);
    boardFrame.position.set(0, height / 2 + 0.14, 0);
    boardFrame.rotation.x = -0.14;
    boardFrame.castShadow = true;
    boardFrame.receiveShadow = true;
    easel.add(boardFrame);

    const boardFace = new THREE.Mesh(track(new THREE.PlaneGeometry(width, height)), recFaceMat);
    boardFace.position.set(0, height / 2 + 0.14, 0.022);
    boardFace.rotation.x = -0.14;
    easel.add(boardFace);

    // Rear easel prop leg
    const rearLeg = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, height * 0.88, 0.04)), darkWoodMat);
    rearLeg.position.set(0, height * 0.42, -0.16);
    rearLeg.rotation.x = 0.32;
    rearLeg.castShadow = true;
    easel.add(rearLeg);

    return easel;
  };

  // Tabletop stand inside the storefront display window
  const windowEasel = buildEaselSign(0.66, 0.88);
  windowEasel.position.set(-1.35, 0.54, 0.05);
  windowEasel.rotation.y = -0.18;
  showcaseGroup.add(windowEasel);

  // Accent soft showcase lighting inside window bay
  const showcaseLight = new THREE.PointLight('#ffe4c4', 0.8, 5.5, 1.8);
  showcaseLight.position.set(0, 2.55, 0.15);
  showcaseGroup.add(showcaseLight);
  rig.registerLight({
    light: showcaseLight,
    dayIntensity: 0.6,
    duskIntensity: 2.0,
    nightIntensity: 3.4,
  });

  root.add(showcaseGroup);
  colliders.push({ minX: 2.35, maxX: 6.85, minZ: 0.75, maxZ: 1.75 });

  // =========================================================================
  // 4. ACCESSIBLE EXTERIOR WELCOME STAND BESIDE ENTRANCE (X = +1.85, Z = +3.25)
  // =========================================================================
  const outdoorStandGroup = new THREE.Group();
  outdoorStandGroup.position.set(1.88, 0.10, 3.25);
  outdoorStandGroup.rotation.y = -0.28;

  const outdoorEasel = buildEaselSign(0.62, 0.84);
  // Lift legs slightly with wooden stand feet for floor-standing presence
  const footBarGeo = track(new THREE.BoxGeometry(0.05, 0.32, 0.05));
  const footL = new THREE.Mesh(footBarGeo, darkWoodMat);
  footL.position.set(-0.24, 0.16, 0.02);
  footL.castShadow = true;
  outdoorStandGroup.add(footL);

  const footR = new THREE.Mesh(footBarGeo, darkWoodMat);
  footR.position.set(0.24, 0.16, 0.02);
  footR.castShadow = true;
  outdoorStandGroup.add(footR);

  outdoorEasel.position.y = 0.14;
  outdoorStandGroup.add(outdoorEasel);

  // Invisible hit proxy for clicking the recommendation board
  const boardHitProxy = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.75, 1.2, 0.45)),
    track(new THREE.MeshBasicMaterial({ visible: false }))
  );
  boardHitProxy.position.y = 0.6;
  boardHitProxy.layers.enable(1);
  outdoorStandGroup.add(boardHitProxy);

  root.add(outdoorStandGroup);
  colliders.push({ minX: 1.48, maxX: 2.28, minZ: 2.9, maxZ: 3.6 });

  interactives.push({
    id: 'recommend-board',
    label: '本日のヘアスタイル＆ヘッドスパおすすめ立牌',
    object: boardHitProxy,
  });

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    recommendWorldPos: new THREE.Vector3(1.88, 0.10, 3.25),
    dispose,
  };
}
