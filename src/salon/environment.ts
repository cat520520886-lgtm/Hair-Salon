import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { TimeOfDay } from './types';

export function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export interface EmissiveBinding {
  material: THREE.MeshStandardMaterial;
  dayIntensity: number;
  duskIntensity: number;
  nightIntensity: number;
}

export interface PointLightBinding {
  light: THREE.PointLight;
  dayIntensity: number;
  duskIntensity: number;
  nightIntensity: number;
}

export interface EnvironmentRig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  composer: EffectComposer | null;
  bloomPass: UnrealBloomPass | null;
  isSoftwareGl: boolean;
  setTimeOfDay: (mode: TimeOfDay) => void;
  update: (delta: number) => void;
  resize: (width: number, height: number) => void;
  registerEmissive: (binding: EmissiveBinding) => void;
  registerLight: (binding: PointLightBinding) => void;
  dispose: () => void;
}

interface LightingTarget {
  skyColor: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  keyColor: THREE.Color;
  keyIntensity: number;
  keyPos: THREE.Vector3;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  envIntensity: number;
  bloomStrength: number;
}

const LIGHTING_PRESETS: Record<TimeOfDay, LightingTarget> = {
  day: {
    skyColor: new THREE.Color('#c8dce9'),
    fogColor: new THREE.Color('#cfdce6'),
    fogDensity: 0.011,
    keyColor: new THREE.Color('#fff5e4'),
    keyIntensity: 1.75,
    keyPos: new THREE.Vector3(14, 21, 18),
    hemiSky: new THREE.Color('#c7e2ff'),
    hemiGround: new THREE.Color('#8a7968'),
    hemiIntensity: 0.72,
    envIntensity: 0.65,
    bloomStrength: 0.14,
  },
  dusk: {
    skyColor: new THREE.Color('#ba745c'),
    fogColor: new THREE.Color('#a46c64'),
    fogDensity: 0.014,
    keyColor: new THREE.Color('#ff8e47'),
    keyIntensity: 1.55,
    keyPos: new THREE.Vector3(-19, 6.2, 16),
    hemiSky: new THREE.Color('#f0a27b'),
    hemiGround: new THREE.Color('#423640'),
    hemiIntensity: 0.56,
    envIntensity: 0.42,
    bloomStrength: 0.22,
  },
  night: {
    skyColor: new THREE.Color('#111827'),
    fogColor: new THREE.Color('#131b2b'),
    fogDensity: 0.016,
    keyColor: new THREE.Color('#7390c4'),
    keyIntensity: 0.42,
    keyPos: new THREE.Vector3(-10, 18, 12),
    hemiSky: new THREE.Color('#2d4066'),
    hemiGround: new THREE.Color('#1a171c'),
    hemiIntensity: 0.36,
    envIntensity: 0.24,
    bloomStrength: 0.24,
  },
};

export function createEnvironmentRig(container: HTMLElement): EnvironmentRig {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // Calibrated exposure 0.85 to prevent overexposure on plaster, wood slats, glass, and crosswalk stripes
  renderer.toneMappingExposure = 0.85;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const initialPreset = LIGHTING_PRESETS.day;
  scene.background = initialPreset.skyColor.clone();
  scene.fog = new THREE.FogExp2(initialPreset.fogColor.getHex(), initialPreset.fogDensity);

  // Mandatory PMREM studio environment reflection
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = initialPreset.envIntensity;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(54, width / height, 0.12, 160);
  camera.position.set(0, 2.2, 10.5);

  // Warm/Cool 3-point exterior lighting rig
  const hemiLight = new THREE.HemisphereLight(
    initialPreset.hemiSky.getHex(),
    initialPreset.hemiGround.getHex(),
    initialPreset.hemiIntensity
  );
  hemiLight.position.set(0, 30, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(initialPreset.keyColor.getHex(), initialPreset.keyIntensity);
  keyLight.position.copy(initialPreset.keyPos);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 65;
  const shadowBounds = 18;
  keyLight.shadow.camera.left = -shadowBounds;
  keyLight.shadow.camera.right = shadowBounds;
  keyLight.shadow.camera.top = shadowBounds;
  keyLight.shadow.camera.bottom = -shadowBounds;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);
  scene.add(keyLight.target);
  keyLight.target.position.set(0, 1.0, 2.0);

  // Soft cool-neutral rim/fill light from rear-side so dark silhouettes retain crisp edge detail
  const rimLight = new THREE.DirectionalLight('#b4cbe8', 0.25);
  rimLight.position.set(-14, 10, -14);
  scene.add(rimLight);

  // Post-processing with conservative bloom (threshold 0.92, strength 0.24)
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.24, // strength
      0.35, // radius
      0.92  // threshold: only bright signage lightboxes & night lamps glow subtly
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  let currentMode: TimeOfDay = 'day';
  let weightDay = 1;
  let weightDusk = 0;
  let weightNight = 0;

  const emissiveBindings: EmissiveBinding[] = [];
  const lightBindings: PointLightBinding[] = [];

  const tmpColorA = new THREE.Color();
  const tmpColorB = new THREE.Color();
  const tmpPos = new THREE.Vector3();

  function setTimeOfDay(mode: TimeOfDay) {
    currentMode = mode;
  }

  function registerEmissive(binding: EmissiveBinding) {
    emissiveBindings.push(binding);
  }

  function registerLight(binding: PointLightBinding) {
    lightBindings.push(binding);
  }

  function update(delta: number) {
    const dt = Math.min(delta, 0.08);
    const speed = 3.5;
    const tDay = currentMode === 'day' ? 1 : 0;
    const tDusk = currentMode === 'dusk' ? 1 : 0;
    const tNight = currentMode === 'night' ? 1 : 0;

    weightDay = THREE.MathUtils.damp(weightDay, tDay, speed, dt);
    weightDusk = THREE.MathUtils.damp(weightDusk, tDusk, speed, dt);
    weightNight = THREE.MathUtils.damp(weightNight, tNight, speed, dt);

    const sum = Math.max(weightDay + weightDusk + weightNight, 0.0001);
    const wD = weightDay / sum;
    const wU = weightDusk / sum;
    const wN = weightNight / sum;

    const pD = LIGHTING_PRESETS.day;
    const pU = LIGHTING_PRESETS.dusk;
    const pN = LIGHTING_PRESETS.night;

    // Sky & fog blend
    tmpColorA.setRGB(
      pD.skyColor.r * wD + pU.skyColor.r * wU + pN.skyColor.r * wN,
      pD.skyColor.g * wD + pU.skyColor.g * wU + pN.skyColor.g * wN,
      pD.skyColor.b * wD + pU.skyColor.b * wU + pN.skyColor.b * wN
    );
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(tmpColorA);
    }

    tmpColorB.setRGB(
      pD.fogColor.r * wD + pU.fogColor.r * wU + pN.fogColor.r * wN,
      pD.fogColor.g * wD + pU.fogColor.g * wU + pN.fogColor.g * wN,
      pD.fogColor.b * wD + pU.fogColor.b * wU + pN.fogColor.b * wN
    );
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(tmpColorB);
      scene.fog.density = pD.fogDensity * wD + pU.fogDensity * wU + pN.fogDensity * wN;
    }

    // Key directional light
    keyLight.color.setRGB(
      pD.keyColor.r * wD + pU.keyColor.r * wU + pN.keyColor.r * wN,
      pD.keyColor.g * wD + pU.keyColor.g * wU + pN.keyColor.g * wN,
      pD.keyColor.b * wD + pU.keyColor.b * wU + pN.keyColor.b * wN
    );
    keyLight.intensity = pD.keyIntensity * wD + pU.keyIntensity * wU + pN.keyIntensity * wN;

    tmpPos.set(
      pD.keyPos.x * wD + pU.keyPos.x * wU + pN.keyPos.x * wN,
      pD.keyPos.y * wD + pU.keyPos.y * wU + pN.keyPos.y * wN,
      pD.keyPos.z * wD + pU.keyPos.z * wU + pN.keyPos.z * wN
    );
    keyLight.position.copy(tmpPos);

    // Hemisphere light
    hemiLight.color.setRGB(
      pD.hemiSky.r * wD + pU.hemiSky.r * wU + pN.hemiSky.r * wN,
      pD.hemiSky.g * wD + pU.hemiSky.g * wU + pN.hemiSky.g * wN,
      pD.hemiSky.b * wD + pU.hemiSky.b * wU + pN.hemiSky.b * wN
    );
    hemiLight.groundColor.setRGB(
      pD.hemiGround.r * wD + pU.hemiGround.r * wU + pN.hemiGround.r * wN,
      pD.hemiGround.g * wD + pU.hemiGround.g * wU + pN.hemiGround.g * wN,
      pD.hemiGround.b * wD + pU.hemiGround.b * wU + pN.hemiGround.b * wN
    );
    hemiLight.intensity = pD.hemiIntensity * wD + pU.hemiIntensity * wU + pN.hemiIntensity * wN;

    scene.environmentIntensity = pD.envIntensity * wD + pU.envIntensity * wU + pN.envIntensity * wN;
    rimLight.intensity = 0.25 * wD + 0.18 * wU + 0.14 * wN;

    if (bloomPass) {
      bloomPass.strength = pD.bloomStrength * wD + pU.bloomStrength * wU + pN.bloomStrength * wN;
    }

    // Update registered emissive surfaces & local lights
    for (let i = 0; i < emissiveBindings.length; i++) {
      const b = emissiveBindings[i];
      b.material.emissiveIntensity = b.dayIntensity * wD + b.duskIntensity * wU + b.nightIntensity * wN;
    }
    for (let i = 0; i < lightBindings.length; i++) {
      const l = lightBindings[i];
      l.light.intensity = l.dayIntensity * wD + l.duskIntensity * wU + l.nightIntensity * wN;
    }
  }

  function resize(w: number, h: number) {
    const safeW = Math.max(w, 1);
    const safeH = Math.max(h, 1);
    camera.aspect = safeW / safeH;
    camera.updateProjectionMatrix();
    renderer.setSize(safeW, safeH);
    if (composer) {
      composer.setSize(safeW, safeH);
    }
    if (bloomPass) {
      bloomPass.resolution.set(safeW, safeH);
    }
  }

  function dispose() {
    envRenderTarget.dispose();
    composer?.dispose();
    renderer.dispose();
    if (renderer.domElement.parentElement === container) {
      container.removeChild(renderer.domElement);
    }
  }

  return {
    renderer,
    scene,
    camera,
    composer,
    bloomPass,
    isSoftwareGl,
    setTimeOfDay,
    update,
    resize,
    registerEmissive,
    registerLight,
    dispose,
  };
}
