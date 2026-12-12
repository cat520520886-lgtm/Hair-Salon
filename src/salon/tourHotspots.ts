import * as THREE from 'three';
import { EnvironmentRig } from './environment';
import { createContactShadowTexture, createTourHotspotBadgeTexture } from './textures';
import { InteractiveId, InteractiveTarget } from './types';

export interface TourHotspotDefinition {
  code: string;
  interactiveId: InteractiveId;
  jpTitle: string;
  zhSubtitle: string;
  position: [number, number, number];
  rotationY: number;
}

export interface TourHotspotsResult {
  update: (elapsed: number) => void;
  dispose: () => void;
}

const HOTSPOT_DEFS: TourHotspotDefinition[] = [
  {
    code: '01',
    interactiveId: 'recommend-board',
    jpTitle: 'お店の外観と横断歩道',
    zhSubtitle: '街景外觀・立體招牌・斑馬線',
    position: [-1.45, 2.02, 2.82],
    rotationY: 0,
  },
  {
    code: '02',
    interactiveId: 'reception-desk',
    jpTitle: '入り口と受付カウンター',
    zhSubtitle: '迎賓玄關・預約櫃檯・諮詢表',
    position: [0.15, 1.92, -1.68],
    rotationY: 0,
  },
  {
    code: '03',
    interactiveId: 'lookbook-wall',
    jpTitle: 'ヘアスタイル相談ウォール',
    zhSubtitle: '髮型風格型錄・染髮色卡牆',
    position: [4.65, 2.04, -2.18],
    rotationY: 0,
  },
  {
    code: '04',
    interactiveId: 'styling-station',
    jpTitle: 'カット・スタイリングブース',
    zhSubtitle: '剪髮鏡台・工具車・吹風造型',
    position: [-6.12, 2.04, -1.35],
    rotationY: Math.PI / 2,
  },
  {
    code: '05',
    interactiveId: 'shampoo-booth',
    jpTitle: 'シャンプーブース',
    zhSubtitle: '洗髮護髮按摩區・頭皮 SPA',
    position: [4.58, 2.04, -3.65],
    rotationY: -Math.PI / 4,
  },
  {
    code: '06',
    interactiveId: 'color-bar',
    jpTitle: 'カラー・パーマバー',
    zhSubtitle: '染燙調配吧台・紅外線加熱儀',
    position: [-0.42, 1.98, -5.62],
    rotationY: 0,
  },
  {
    code: '07',
    interactiveId: 'retail-shelf',
    jpTitle: 'ヘアケア棚・VIP・準備室',
    zhSubtitle: '護髮油試用・洗護禮盒・VIP區',
    position: [6.45, 1.88, -0.25],
    rotationY: -Math.PI / 2,
  },
  {
    code: '08',
    interactiveId: 'laundry-restroom',
    jpTitle: 'お手洗い・ランドリー室',
    zhSubtitle: '洗手間・洗烘衣機・熱毛巾整備',
    position: [6.25, 2.02, -8.98],
    rotationY: -Math.PI / 4,
  },
];

export function buildTourHotspotsAndContactShadows(
  rig: EnvironmentRig,
  interactives: InteractiveTarget[]
): TourHotspotsResult {
  const { scene, renderer } = rig;
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  scene.add(root);

  // =========================================================================
  // 1. 8-ZONE JAPANESE TOUR HOTSPOTS (CLICKABLE LAYER-1 PINS, NO BLOOM BLOWOUT)
  // =========================================================================
  const brassMat = track(new THREE.MeshStandardMaterial({ color: '#cca56b', roughness: 0.28, metalness: 0.85 }));
  const roseAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d98c98',
      emissive: new THREE.Color('#c77380'),
      emissiveIntensity: 0.24,
      roughness: 0.35,
    })
  );

  const floatingNodes: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];
  const badgeGeo = track(new THREE.PlaneGeometry(0.92, 0.29));
  const pinStemGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 10));
  const pinRingGeo = track(new THREE.TorusGeometry(0.065, 0.014, 10, 22));
  const hitBoxGeo = track(new THREE.BoxGeometry(0.96, 0.48, 0.32));

  HOTSPOT_DEFS.forEach((def, idx) => {
    const marker = new THREE.Group();
    marker.position.set(def.position[0], def.position[1], def.position[2]);
    marker.rotation.y = def.rotationY;

    const badgeTex = track(createTourHotspotBadgeTexture(def.code, def.jpTitle, def.zhSubtitle, anisotropy));
    const badgeMat = track(
      new THREE.MeshBasicMaterial({
        map: badgeTex,
        transparent: true,
        side: THREE.DoubleSide,
      })
    );
    const badgeMesh = new THREE.Mesh(badgeGeo, badgeMat);
    marker.add(badgeMesh);

    const stem = new THREE.Mesh(pinStemGeo, brassMat);
    stem.position.y = -0.24;
    marker.add(stem);

    const ring = new THREE.Mesh(pinRingGeo, roseAccentMat);
    ring.position.y = -0.37;
    marker.add(ring);

    const hitMesh = new THREE.Mesh(hitBoxGeo, track(new THREE.MeshBasicMaterial({ visible: false })));
    hitMesh.layers.enable(1);
    marker.add(hitMesh);
    interactives.push({
      id: def.interactiveId,
      label: `${def.code} ${def.jpTitle}`,
      object: hitMesh,
    });

    root.add(marker);
    floatingNodes.push({ group: marker, baseY: def.position[1], phase: idx * 0.78 });
  });

  // Add subtle VIP Suite marker at the VIP corridor entrance so VIP & Prep stay discoverable too
  const vipTex = track(createTourHotspotBadgeTexture('VIP', 'VIP個室・準備室', '特別包廂與造型師準備室', anisotropy));
  const vipMarker = new THREE.Group();
  vipMarker.position.set(-2.35, 2.02, -8.46);
  const vipBadge = new THREE.Mesh(
    badgeGeo,
    track(new THREE.MeshBasicMaterial({ map: vipTex, transparent: true, side: THREE.DoubleSide }))
  );
  vipMarker.add(vipBadge);
  const vipStem = new THREE.Mesh(pinStemGeo, brassMat);
  vipStem.position.y = -0.24;
  vipMarker.add(vipStem);
  const vipRing = new THREE.Mesh(pinRingGeo, roseAccentMat);
  vipRing.position.y = -0.37;
  vipMarker.add(vipRing);
  const vipHit = new THREE.Mesh(hitBoxGeo, track(new THREE.MeshBasicMaterial({ visible: false })));
  vipHit.layers.enable(1);
  vipMarker.add(vipHit);
  interactives.push({ id: 'vip-suite', label: 'VIP 特別個室與準備室', object: vipHit });
  root.add(vipMarker);
  floatingNodes.push({ group: vipMarker, baseY: 2.02, phase: 2.6 });

  // =========================================================================
  // 2. GROUNDED SOFT CONTACT SHADOW DISCS ACROSS ALL SALON FIXTURES & NPCS
  // =========================================================================
  const contactTex = track(createContactShadowTexture());
  const contactMat = track(
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
    })
  );
  const unitDiscGeo = track(new THREE.PlaneGeometry(1, 1));

  // [x, y, z, width, depth]
  const shadowPlacements: Array<[number, number, number, number, number]> = [
    // Block 1 exterior planters & sign stand
    [-2.55, 0.106, 2.88, 0.78, 0.64],
    [-1.95, 0.106, 2.55, 1.15, 0.75],
    [1.95, 0.106, 2.55, 1.15, 0.75],
    // Block 2 waiting sofa, coffee table & receptionist
    [-2.15, 0.128, 0.18, 2.05, 1.05],
    [-2.15, 0.128, -0.58, 0.92, 0.72],
    [1.35, 0.128, -1.60, 0.62, 0.62],
    // Block 3 hydraulic styling chairs, carts & stylist NPC
    [-7.35, 0.128, -1.35, 0.95, 0.95],
    [-7.35, 0.128, -3.65, 0.95, 0.95],
    [-7.35, 0.128, -5.95, 0.95, 0.95],
    [-6.85, 0.128, -2.25, 0.65, 0.58],
    [-6.85, 0.128, -4.55, 0.65, 0.58],
    [-6.85, 0.128, -6.85, 0.65, 0.58],
    [-6.12, 0.128, -2.35, 0.64, 0.64],
    // Block 4 reclining shampoo beds & mist steamer
    [5.65, 0.128, -3.95, 1.75, 0.98],
    [5.65, 0.128, -5.55, 1.75, 0.98],
    [5.65, 0.128, -7.15, 1.75, 0.98],
    [4.65, 0.128, -4.75, 0.72, 0.72],
    // Block 5 perm chairs, infrared processor & colorist NPC
    [-2.05, 0.128, -5.45, 0.88, 0.88],
    [-2.05, 0.128, -6.95, 0.88, 0.88],
    [-2.74, 0.128, -5.45, 0.76, 0.76],
    [0.62, 0.128, -4.88, 0.64, 0.64],
    // Block 6 retail tables & consultant NPC
    [6.45, 0.128, -0.25, 1.05, 1.05],
    [7.62, 0.128, 1.36, 1.15, 0.85],
    [7.56, 0.128, 0.46, 0.64, 0.64],
    // Block 7 VIP chair, shampoo bed, sofa, coffee table, workbench & master NPC
    [-7.12, 0.128, -10.05, 0.92, 0.92],
    [-4.95, 0.128, -10.65, 1.05, 1.75],
    [-2.64, 0.128, -10.58, 0.98, 1.65],
    [-3.46, 0.128, -10.58, 0.88, 0.88],
    [-6.08, 0.128, -9.42, 0.64, 0.64],
    [1.85, 0.128, -8.76, 2.05, 0.82],
  ];

  for (const [sx, sy, sz, sw, sd] of shadowPlacements) {
    const disc = new THREE.Mesh(unitDiscGeo, contactMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(sx, sy, sz);
    disc.scale.set(sw, sd, 1);
    root.add(disc);
  }

  function update(elapsed: number) {
    for (let i = 0; i < floatingNodes.length; i++) {
      const n = floatingNodes[i];
      n.group.position.y = n.baseY + Math.sin(elapsed * 2.1 + n.phase) * 0.032;
    }
  }

  function dispose() {
    for (const d of disposables) {
      d.dispose();
    }
    scene.remove(root);
  }

  return {
    update,
    dispose,
  };
}
