import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  // Prefer OffscreenCanvas for procedural generation when available, then mirror or wrap
  // Note: HTMLCanvasElement is universally accepted by THREE.CanvasTexture without any WebGL upload quirks
  // while OffscreenCanvas rendering via 2D context is functionally identical. We use OffscreenCanvas if
  // supported and copy/wrap seamlessly.
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function createProceduralSurface(
  width: number,
  height: number,
  drawFn: (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, w: number, h: number) => void
): HTMLCanvasElement | OffscreenCanvas {
  if (typeof OffscreenCanvas !== 'undefined') {
    const offscreen = new OffscreenCanvas(width, height);
    const ctx = offscreen.getContext('2d');
    if (ctx) {
      drawFn(ctx, width, height);
      return offscreen;
    }
  }
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext('2d')!;
  drawFn(ctx, width, height);
  return canvas;
}

function configureTexture(
  source: HTMLCanvasElement | OffscreenCanvas,
  anisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(source as unknown as HTMLCanvasElement);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper for repeatable organic micro-textures
function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createWoodSlatTextures(anisotropy: number, repeatX = 2, repeatY = 1): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(101);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#9c6e49';
    ctx.fillRect(0, 0, w, h);

    const slats = 16;
    const slatW = w / slats;
    for (let i = 0; i < slats; i++) {
      const x = i * slatW;
      const toneShift = (rand() - 0.5) * 22;
      const r = Math.round(166 + toneShift);
      const g = Math.round(118 + toneShift * 0.8);
      const b = Math.round(78 + toneShift * 0.6);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x + 3, 0, slatW - 6, h);

      // Vertical wood grain fibers
      for (let gLine = 0; gLine < 28; gLine++) {
        const gx = x + 4 + rand() * (slatW - 8);
        const alpha = 0.05 + rand() * 0.1;
        ctx.strokeStyle = rand() > 0.4 ? `rgba(82, 46, 22, ${alpha})` : `rgba(218, 178, 134, ${alpha * 0.7})`;
        ctx.lineWidth = 0.8 + rand() * 1.6;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        for (let y = 0; y <= h; y += 64) {
          ctx.lineTo(gx + Math.sin(y * 0.015 + gLine) * 2.2, y);
        }
        ctx.stroke();
      }

      // Dark slat groove seam
      ctx.fillStyle = '#3b2414';
      ctx.fillRect(x, 0, 3, h);
      ctx.fillRect(x + slatW - 3, 0, 3, h);
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(165,165,165)';
    ctx.fillRect(0, 0, w, h);
    const slats = 16;
    const slatW = w / slats;
    for (let i = 0; i < slats; i++) {
      const x = i * slatW;
      const v = Math.round(145 + (rand() - 0.5) * 30);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x + 3, 0, slatW - 6, h);
      for (let k = 0; k < 20; k++) {
        const gx = x + 4 + rand() * (slatW - 8);
        const gv = Math.round(130 + rand() * 50);
        ctx.strokeStyle = `rgb(${gv},${gv},${gv})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgb(235,235,235)';
      ctx.fillRect(x, 0, 3, h);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(190,190,190)';
    ctx.fillRect(0, 0, w, h);
    const slats = 16;
    const slatW = w / slats;
    for (let i = 0; i < slats; i++) {
      const x = i * slatW;
      ctx.fillStyle = 'rgb(205,205,205)';
      ctx.fillRect(x + 4, 0, slatW - 8, h);
      for (let k = 0; k < 22; k++) {
        const gx = x + 5 + rand() * (slatW - 10);
        const bv = Math.round(175 + rand() * 35);
        ctx.strokeStyle = `rgb(${bv},${bv},${bv})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      // Deep recess between slats
      ctx.fillStyle = 'rgb(35,35,35)';
      ctx.fillRect(x, 0, 3, h);
      ctx.fillRect(x + slatW - 3, 0, 3, h);
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createBrickPlasterTextures(anisotropy: number, repeatX = 3, repeatY = 2): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(202);
  const rows = 16;
  const cols = 8;
  const rowH = size / rows;
  const colW = size / cols;

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    // Warm off-white / warm-gray mortar base (calibrated below 235 to prevent overexposure)
    ctx.fillStyle = '#cbc5ba';
    ctx.fillRect(0, 0, w, h);

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offset;
        const by = r * rowH;
        const shift = (rand() - 0.5) * 14;
        const cr = Math.round(218 + shift);
        const cg = Math.round(212 + shift);
        const cb = Math.round(202 + shift);
        ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        ctx.fillRect(bx + 4, by + 4, colW - 8, rowH - 8);

        // Mineral speckle on stone/brick face
        for (let s = 0; s < 35; s++) {
          const sx = bx + 6 + rand() * (colW - 12);
          const sy = by + 6 + rand() * (rowH - 12);
          ctx.fillStyle = rand() > 0.5 ? 'rgba(150,142,130,0.16)' : 'rgba(238,234,226,0.18)';
          ctx.fillRect(sx, sy, 2 + rand() * 3, 2 + rand() * 2);
        }
      }
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(228,228,228)';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offset;
        const by = r * rowH;
        const rv = Math.round(178 + rand() * 32);
        ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
        ctx.fillRect(bx + 4, by + 4, colW - 8, rowH - 8);
      }
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(85,85,85)'; // recessed mortar joints
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * colW + offset;
        const by = r * rowH;
        const bv = Math.round(195 + (rand() - 0.5) * 24);
        ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        ctx.fillRect(bx + 4, by + 4, colW - 8, rowH - 8);
      }
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createSidewalkStoneTextures(anisotropy: number, repeatX = 10, repeatY = 3): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(303);
  const rows = 8;
  const cols = 8;
  const cellW = size / cols;
  const cellH = size / rows;

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#8b8a84';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      const stagger = (r % 2) * (cellW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cellW + stagger;
        const y = r * cellH;
        const delta = (rand() - 0.5) * 18;
        const baseR = Math.round(168 + delta);
        const baseG = Math.round(164 + delta);
        const baseB = Math.round(156 + delta);
        ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
        ctx.fillRect(x + 4, y + 4, cellW - 8, cellH - 8);

        // Granite micro flecks
        for (let k = 0; k < 50; k++) {
          const fx = x + 6 + rand() * (cellW - 12);
          const fy = y + 6 + rand() * (cellH - 12);
          ctx.fillStyle = rand() > 0.5 ? 'rgba(95,94,90,0.22)' : 'rgba(218,214,206,0.2)';
          ctx.fillRect(fx, fy, 2, 2);
        }
      }
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(220,220,220)';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      const stagger = (r % 2) * (cellW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cellW + stagger;
        const y = r * cellH;
        const rv = Math.round(170 + rand() * 35);
        ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
        ctx.fillRect(x + 4, y + 4, cellW - 8, cellH - 8);
      }
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(50,50,50)';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      const stagger = (r % 2) * (cellW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cellW + stagger;
        const y = r * cellH;
        const bv = Math.round(195 + (rand() - 0.5) * 18);
        ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        ctx.fillRect(x + 4, y + 4, cellW - 8, cellH - 8);
      }
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createAsphaltTextures(anisotropy: number, repeatX = 14, repeatY = 3): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(404);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#36393f';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 24000; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const shade = Math.round(42 + rand() * 36);
      ctx.fillStyle = `rgb(${shade},${shade + 1},${shade + 4})`;
      ctx.fillRect(x, y, 2 + rand() * 2, 2 + rand() * 2);
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(205,205,205)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const rv = Math.round(170 + rand() * 65);
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fillRect(x, y, 3, 3);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,128)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 18000; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const bv = Math.round(70 + rand() * 140);
      ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctx.fillRect(x, y, 2, 2);
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createCrosswalkStripeTextures(anisotropy: number): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(505);

  // Off-white thermoplastic road paint (#dedcd6) with subtle asphalt texture bleed so it never blows out white
  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#dcdad4';
    ctx.fillRect(0, 0, w, h);

    // Subtle longitudinal tire scuffs and micro-aggregate grit
    for (let i = 0; i < 3800; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const dark = rand() > 0.6;
      ctx.fillStyle = dark ? 'rgba(95,96,100,0.14)' : 'rgba(232,230,224,0.22)';
      ctx.fillRect(x, y, 2 + rand() * 3, 2 + rand() * 3);
    }
    // Slight weathered edge fade along top/bottom
    const edgeGrad = ctx.createLinearGradient(0, 0, 0, h);
    edgeGrad.addColorStop(0, 'rgba(65,67,72,0.18)');
    edgeGrad.addColorStop(0.06, 'rgba(65,67,72,0)');
    edgeGrad.addColorStop(0.94, 'rgba(65,67,72,0)');
    edgeGrad.addColorStop(1, 'rgba(65,67,72,0.18)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, w, h);
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(185,185,185)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      const v = Math.round(160 + rand() * 55);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(160,160,160)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      const v = Math.round(115 + rand() * 90);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, 1, 1),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, 1, 1),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, 1, 1),
  };
}

export function createInteriorOakTextures(anisotropy: number, repeatX = 5, repeatY = 5): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(606);
  const planksX = 4;
  const planksY = 12;
  const pw = size / planksX;
  const ph = size / planksY;

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#b9936c';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < planksY; r++) {
      const shiftX = (r % 2) * (pw * 0.5);
      for (let c = -1; c <= planksX; c++) {
        const x = c * pw + shiftX;
        const y = r * ph;
        const t = (rand() - 0.5) * 18;
        ctx.fillStyle = `rgb(${Math.round(188 + t)},${Math.round(150 + t * 0.85)},${Math.round(110 + t * 0.7)})`;
        ctx.fillRect(x + 2, y + 2, pw - 4, ph - 4);
        for (let g = 0; g < 10; g++) {
          ctx.strokeStyle = 'rgba(110,72,38,0.12)';
          ctx.lineWidth = 1;
          const gy = y + 4 + rand() * (ph - 8);
          ctx.beginPath();
          ctx.moveTo(x + 2, gy);
          ctx.lineTo(x + pw - 2, gy + (rand() - 0.5) * 3);
          ctx.stroke();
        }
      }
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(130,130,130)';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < planksY; r++) {
      const shiftX = (r % 2) * (pw * 0.5);
      for (let c = -1; c <= planksX; c++) {
        const x = c * pw + shiftX;
        const y = r * ph;
        const rv = Math.round(112 + rand() * 34);
        ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
        ctx.fillRect(x + 2, y + 2, pw - 4, ph - 4);
      }
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(70,70,70)';
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < planksY; r++) {
      const shiftX = (r % 2) * (pw * 0.5);
      for (let c = -1; c <= planksX; c++) {
        const x = c * pw + shiftX;
        const y = r * ph;
        ctx.fillStyle = 'rgb(190,190,190)';
        ctx.fillRect(x + 2, y + 2, pw - 4, ph - 4);
      }
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

function drawSakuraPetalCluster(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-radius * 0.42, -radius * 0.45, -radius * 0.35, -radius * 0.95, -radius * 0.08, -radius);
    ctx.lineTo(0, -radius * 0.84);
    ctx.lineTo(radius * 0.08, -radius);
    ctx.bezierCurveTo(radius * 0.35, -radius * 0.95, radius * 0.42, -radius * 0.45, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c88b65';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createMainSignTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(1024, 256, (ctx, w, h) => {
    // Warm cream backlit acrylic signboard (calibrated luminance so bloom stays gentle)
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f3ece1');
    bg.addColorStop(1, '#e7dccb');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle hairline inner border
    ctx.strokeStyle = '#9c7d63';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Sakura flower emblem on the left
    drawSakuraPetalCluster(ctx, 118, h / 2, 54, '#df8f9a');

    // Japanese main title
    ctx.fillStyle = '#2d221c';
    ctx.textAlign = 'center';
    ctx.font = '700 66px "Noto Serif JP", "Hiragino Mincho ProN", serif';
    ctx.fillText('ヘアサロン・さくら', w / 2 + 28, 108);

    // English & Service subtitle
    ctx.fillStyle = '#5e493c';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HAIR SALON SAKURA   ·   カット・カラー・ヘッドスパ', w / 2 + 28, 174);

    // Subtle bottom accent bar
    ctx.fillStyle = '#d48490';
    ctx.fillRect(280, 202, w - 500, 4);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createIconLightboxTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 512, (ctx, w, h) => {
    const bg = ctx.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * 0.55);
    bg.addColorStop(0, '#f7efe6');
    bg.addColorStop(1, '#e8dac9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Outer circular ring
    ctx.strokeStyle = '#3d2d24';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 224, 0, Math.PI * 2);
    ctx.stroke();

    // Sakura motif behind scissors
    drawSakuraPetalCluster(ctx, w / 2, h / 2 - 22, 118, 'rgba(223, 143, 154, 0.36)');

    // Stylized salon scissors
    ctx.save();
    ctx.translate(w / 2 - 42, h / 2 - 20);
    ctx.rotate(-0.45);
    ctx.strokeStyle = '#2c211b';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -82);
    ctx.lineTo(14, 48);
    ctx.moveTo(22, -82);
    ctx.lineTo(-10, 48);
    ctx.stroke();
    // Finger rings
    ctx.beginPath();
    ctx.arc(-16, 68, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(22, 68, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Stylized hairdryer silhouette on the right
    ctx.save();
    ctx.translate(w / 2 + 64, h / 2 - 28);
    ctx.fillStyle = '#3d2d24';
    ctx.beginPath();
    ctx.roundRect(-48, -28, 76, 44, 16);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-66, -20);
    ctx.lineTo(-46, -24);
    ctx.lineTo(-46, 12);
    ctx.lineTo(-66, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(-8, 10, 24, 66, 9);
    ctx.fill();
    ctx.restore();

    // Label
    ctx.fillStyle = '#2c211b';
    ctx.textAlign = 'center';
    ctx.font = '700 36px "Noto Serif JP", serif';
    ctx.fillText('さくら美容室', w / 2, 412);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createOpenSignTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#32251d';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#d7b892';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    drawSakuraPetalCluster(ctx, 88, h / 2, 34, '#e398a3');

    ctx.fillStyle = '#f5ede2';
    ctx.textAlign = 'center';
    ctx.font = '700 68px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('OPEN', w / 2 + 32, 124);

    ctx.fillStyle = '#dfbfa0';
    ctx.font = '600 34px "Noto Serif JP", sans-serif';
    ctx.fillText('営 業 中', w / 2 + 32, 188);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createRecommendationBoardTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(768, 1024, (ctx, w, h) => {
    // Warm ivory paper card mounted in dark wood easel
    ctx.fillStyle = '#f2ece2';
    ctx.fillRect(0, 0, w, h);

    // Header band
    ctx.fillStyle = '#352821';
    ctx.fillRect(0, 0, w, 190);

    drawSakuraPetalCluster(ctx, 96, 95, 42, '#e296a1');

    ctx.fillStyle = '#f7efe5';
    ctx.textAlign = 'left';
    ctx.font = '700 34px "Noto Serif JP", serif';
    ctx.fillText('本日のヘアスタイル＆', 162, 78);
    ctx.fillText('ヘッドスパおすすめ', 162, 126);
    ctx.fillStyle = '#d8b798';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("TODAY'S STYLING & HEAD SPA MENU", 162, 164);

    // Three recommendation rows
    const items = [
      {
        num: '01',
        jp: '空気感レイヤーカット',
        zh: '空氣感層次剪髮（含洗吹造型）',
        price: '¥5,500',
      },
      {
        num: '02',
        jp: 'さくら艶ケアカラー',
        zh: '櫻花光澤護色染（低刺激配方）',
        price: '¥8,800',
      },
      {
        num: '03',
        jp: '極上炭酸ヘッドスパ',
        zh: '碳酸泉舒壓頭皮SPA（30分）',
        price: '¥4,200',
      },
    ];

    let y = 250;
    for (const item of items) {
      ctx.fillStyle = '#df8f9a';
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.num, 54, y + 32);

      ctx.fillStyle = '#2a201b';
      ctx.font = '700 36px "Noto Serif JP", serif';
      ctx.fillText(item.jp, 118, y + 32);

      ctx.fillStyle = '#6c5a4f';
      ctx.font = '500 24px "Noto Sans TC", sans-serif';
      ctx.fillText(item.zh, 118, y + 76);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#352821';
      ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.price, w - 54, y + 32);
      ctx.textAlign = 'left';

      ctx.strokeStyle = 'rgba(90,72,60,0.2)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(54, y + 118);
      ctx.lineTo(w - 54, y + 118);
      ctx.stroke();

      y += 186;
    }

    // Bottom welcome note
    ctx.fillStyle = '#4a3b32';
    ctx.textAlign = 'center';
    ctx.font = '600 26px "Noto Sans TC", sans-serif';
    ctx.fillText('歡迎入內諮詢 · 10:00 – 20:00', w / 2, 875);
    ctx.fillStyle = '#8b6859';
    ctx.font = '500 22px "Noto Serif JP", serif';
    ctx.fillText('お気軽にどうぞお入りください', w / 2, 922);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createBottleLabelTexture(
  brand: string,
  productType: string,
  accentHex: string,
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#f0ebe1';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, w, 64);

    ctx.strokeStyle = '#473930';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 92, w - 48, h - 120);

    drawSakuraPetalCluster(ctx, w / 2, 182, 36, accentHex);

    ctx.fillStyle = '#2b221c';
    ctx.textAlign = 'center';
    ctx.font = '700 44px "Noto Serif JP", serif';
    ctx.fillText(brand, w / 2, 286);

    ctx.fillStyle = '#645247';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(productType, w / 2, 344);

    ctx.fillStyle = '#8a7669';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BOTANICAL HAIR CARE · 300ml', w / 2, 412);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// =========================================================================
// BLOCK 2 PROCEDURAL PBR TEXTURES & HIGH-RES CANVAS ARTWORK
// =========================================================================

export function createWarmMarbleTextures(anisotropy: number, repeatX = 1, repeatY = 1): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(707);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#c8c3ba';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 45; i++) {
      const gx = rand() * w;
      const gy = rand() * h;
      const gr = 80 + rand() * 190;
      const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, gr);
      const tone = rand() > 0.5 ? 'rgba(218,214,206,0.22)' : 'rgba(154,148,140,0.18)';
      grad.addColorStop(0, tone);
      grad.addColorStop(1, 'rgba(200,195,186,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    for (let v = 0; v < 18; v++) {
      ctx.strokeStyle = v % 3 === 0 ? 'rgba(116,108,98,0.34)' : 'rgba(235,231,223,0.42)';
      ctx.lineWidth = 1.2 + rand() * 3.0;
      ctx.beginPath();
      let x = rand() * w;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < h) {
        y += 28;
        x += (rand() - 0.35) * 32;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(75,75,75)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2000; i++) {
      const rv = Math.round(60 + rand() * 45);
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(150,150,150)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const bv = Math.round(138 + rand() * 24);
      ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createLinenFabricTextures(anisotropy: number, repeatX = 4, repeatY = 4): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(808);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#c9c1b4';
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 6) {
      const shade = Math.round(192 + (rand() - 0.5) * 16);
      ctx.fillStyle = `rgba(${shade},${shade - 6},${shade - 14},0.35)`;
      ctx.fillRect(0, y, w, 2.5);
    }
    for (let x = 0; x < w; x += 6) {
      const shade = Math.round(188 + (rand() - 0.5) * 16);
      ctx.fillStyle = `rgba(${shade},${shade - 6},${shade - 14},0.32)`;
      ctx.fillRect(x, 0, 2.5, h);
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(224,224,224)';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = 'rgb(206,206,206)';
      ctx.fillRect(0, y, w, 3);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(120,120,120)';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = 'rgb(185,185,185)';
      ctx.fillRect(0, y, w, 3);
    }
    for (let x = 0; x < w; x += 6) {
      ctx.fillStyle = 'rgba(210,210,210,0.6)';
      ctx.fillRect(x, 0, 3, h);
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createWovenMatTextures(anisotropy: number): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(909);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#5c4b3d';
    ctx.fillRect(0, 0, w, h);

    const step = 16;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const alt = (x / step + y / step) % 2 === 0;
        const t = (rand() - 0.5) * 14;
        ctx.fillStyle = alt
          ? `rgb(${Math.round(108 + t)},${Math.round(88 + t)},${Math.round(70 + t)})`
          : `rgb(${Math.round(88 + t)},${Math.round(72 + t)},${Math.round(58 + t)})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }

    ctx.strokeStyle = '#332922';
    ctx.lineWidth = 42;
    ctx.strokeRect(21, 21, w - 42, h - 42);
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(235,235,235)';
    ctx.fillRect(0, 0, w, h);
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(80,80,80)';
    ctx.fillRect(0, 0, w, h);
    const step = 16;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        ctx.fillStyle = 'rgb(195,195,195)';
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, 1, 1),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, 1, 1),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, 1, 1),
  };
}

export function createReceptionLogoWallTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(1024, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#ddd5c8');
    grad.addColorStop(1, '#cfc5b6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#a8875a';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    drawSakuraPetalCluster(ctx, w / 2, 138, 44, '#d98b97');

    ctx.fillStyle = '#2d231d';
    ctx.textAlign = 'center';
    ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HAIR SALON SAKURA', w / 2, 274);

    ctx.fillStyle = '#634f43';
    ctx.font = '600 32px "Noto Serif JP", serif';
    ctx.fillText('心を込めたデザイン', w / 2, 344);

    ctx.fillStyle = '#c98591';
    ctx.fillRect(w / 2 - 120, 382, 240, 3);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createBookingTabletTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#1b1715';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#2b2320';
    ctx.fillRect(0, 0, w, 64);

    ctx.fillStyle = '#f4ebe0';
    ctx.font = '700 22px "Noto Sans TC", sans-serif';
    ctx.fillText('SAKURA 予約タブレット', 24, 40);

    ctx.fillStyle = '#e49aa5';
    ctx.textAlign = 'right';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('14:00 Check-in', w - 24, 40);
    ctx.textAlign = 'left';

    const slots = [
      { time: '14:00', guest: 'カット＆カラー · 佐藤担当', status: '来店確認' },
      { time: '15:30', guest: 'ヘッドスパ · 鈴木担当', status: '予約済' },
      { time: '16:30', guest: 'レイヤーカット · 高橋担当', status: '空席あり' },
    ];

    let y = 96;
    for (const s of slots) {
      ctx.fillStyle = '#27211e';
      ctx.fillRect(24, y, w - 48, 74);
      ctx.fillStyle = '#e5c299';
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(s.time, 40, y + 32);
      ctx.fillStyle = '#efe6da';
      ctx.font = '500 17px "Noto Sans TC", sans-serif';
      ctx.fillText(s.guest, 40, y + 58);
      ctx.fillStyle = '#d98c98';
      ctx.textAlign = 'right';
      ctx.font = '600 16px "Noto Sans TC", sans-serif';
      ctx.fillText(s.status, w - 40, y + 44);
      ctx.textAlign = 'left';
      y += 88;
    }
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createConsultationSheetTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 680, (ctx, w, h) => {
    ctx.fillStyle = '#efe9de';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#382c25';
    ctx.font = '700 26px "Noto Serif JP", serif';
    ctx.fillText('カウンセリングシート', 40, 68);
    ctx.fillStyle = '#7b685c';
    ctx.font = '500 16px "Noto Sans TC", sans-serif';
    ctx.fillText('顧客髮型需求諮詢表 · HAIR SALON SAKURA', 40, 98);

    ctx.strokeStyle = '#b9ab9a';
    ctx.lineWidth = 2;
    for (let y = 148; y <= 580; y += 54) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(w - 40, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#4e3f36';
    ctx.font = '500 18px "Noto Serif JP", serif';
    ctx.fillText('□ カット（剪髮）   □ カラー（染髮）', 46, 188);
    ctx.fillText('□ ヘッドスパ（頭皮SPA）   □ トリートメント', 46, 242);
    ctx.fillText('希望の長さ：肩くらい（レイヤー）', 46, 296);
    ctx.fillText('希望のカラー：自然なブラウン', 46, 350);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createHairStyleCardTexture(
  styleKind: 'short-bob' | 'medium-layer' | 'long-wave',
  anisotropy: number
): THREE.CanvasTexture {
  const configs = {
    'short-bob': {
      jp: 'ショートボブ',
      zh: '輕盈日系短鮑伯',
      note: '小顔シルエット · 內彎好整理',
      bg: '#ece5db',
      hair: '#4a3529',
    },
    'medium-layer': {
      jp: 'ミディアムレイヤー',
      zh: '肩上空気感中長層次',
      note: '鎖骨ライン · 柔和自然棕推薦',
      bg: '#eae2d8',
      hair: '#6b4a36',
    },
    'long-wave': {
      jp: 'ロングウェーブ',
      zh: '慵懶光澤長捲髮',
      note: '透明感ウェーブ · 護色光澤修護',
      bg: '#ede6dc',
      hair: '#543b2e',
    },
  };
  const cfg = configs[styleKind];

  const src = createProceduralSurface(512, 680, (ctx, w, h) => {
    ctx.fillStyle = cfg.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#dfd5c6';
    ctx.fillRect(36, 36, w - 72, 410);
    ctx.strokeStyle = '#b49c82';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, w - 72, 410);

    const cx = w / 2;
    ctx.fillStyle = '#d8b7a2';
    ctx.beginPath();
    ctx.roundRect(cx - 24, 240, 48, 70, 12);
    ctx.fill();
    ctx.fillStyle = '#8b6f60';
    ctx.beginPath();
    ctx.ellipse(cx, 355, 108, 62, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cfg.hair;
    if (styleKind === 'short-bob') {
      ctx.beginPath();
      ctx.ellipse(cx, 195, 86, 86, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (styleKind === 'medium-layer') {
      ctx.beginPath();
      ctx.roundRect(cx - 94, 132, 188, 178, 70);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - 88, 150);
      ctx.bezierCurveTo(cx - 120, 240, cx - 95, 340, cx - 108, 415);
      ctx.lineTo(cx + 108, 415);
      ctx.bezierCurveTo(cx + 95, 340, cx + 120, 240, cx + 88, 150);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#e7c6b1';
    ctx.beginPath();
    ctx.ellipse(cx, 198, 56, 70, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cfg.hair;
    ctx.beginPath();
    ctx.arc(cx, 168, 62, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 60, 168);
    ctx.quadraticCurveTo(cx - 50, 232, cx - 36, styleKind === 'short-bob' ? 248 : 292);
    ctx.lineTo(cx - 68, styleKind === 'short-bob' ? 248 : 292);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 60, 168);
    ctx.quadraticCurveTo(cx + 50, 232, cx + 36, styleKind === 'short-bob' ? 248 : 292);
    ctx.lineTo(cx + 68, styleKind === 'short-bob' ? 248 : 292);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2c221c';
    ctx.textAlign = 'center';
    ctx.font = '700 38px "Noto Serif JP", serif';
    ctx.fillText(cfg.jp, w / 2, 515);

    ctx.fillStyle = '#5e4b40';
    ctx.font = '600 24px "Noto Sans TC", sans-serif';
    ctx.fillText(cfg.zh, w / 2, 562);

    ctx.fillStyle = '#8b7364';
    ctx.font = '500 20px "Noto Sans TC", sans-serif';
    ctx.fillText(cfg.note, w / 2, 608);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createColorChartHeaderTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#362922';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8a679';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    ctx.fillStyle = '#f5ede2';
    ctx.textAlign = 'center';
    ctx.font = '700 36px "Noto Serif JP", serif';
    ctx.fillText('カラーチャート', w / 2, 92);
    ctx.fillStyle = '#dfb994';
    ctx.font = '600 22px "Noto Sans TC", sans-serif';
    ctx.fillText('染髮髮束色卡板 · Natural & Ash', w / 2, 152);
    ctx.fillStyle = '#bca797';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HAIR COLOR SWATCH COLLECTION', w / 2, 204);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createMagazineCoverTexture(title: string, issue: string, anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(384, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e7dfd3';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#332822';
    ctx.fillRect(24, 110, w - 48, 280);
    drawSakuraPetalCluster(ctx, w / 2, 250, 56, '#dfa0aa');
    ctx.fillStyle = '#2b221d';
    ctx.textAlign = 'center';
    ctx.font = '700 42px "Noto Serif JP", serif';
    ctx.fillText(title, w / 2, 76);
    ctx.fillStyle = '#5e4d42';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(issue, w / 2, 444);
  });
  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// =========================================================================
// BLOCK 3 PROCEDURAL PBR TEXTURES (STITCHED LEATHER & NON-SLIP SALON MAT)
// =========================================================================

export function createStitchedLeatherTextures(
  baseRgb: [number, number, number],
  anisotropy: number
): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(1010 + baseRgb[0]);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
    ctx.fillRect(0, 0, w, h);

    // Subtle pebbled grain
    for (let i = 0; i < 9500; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const shift = (rand() - 0.5) * 20;
      ctx.fillStyle = `rgb(${Math.round(baseRgb[0] + shift)},${Math.round(baseRgb[1] + shift * 0.9)},${Math.round(baseRgb[2] + shift * 0.8)})`;
      ctx.fillRect(x, y, 3, 3);
    }

    // Channel quilting & stitched seam lines
    const cols = 4;
    const step = w / cols;
    ctx.strokeStyle = 'rgba(26,18,14,0.38)';
    ctx.lineWidth = 4;
    for (let c = 1; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * step, 0);
      ctx.lineTo(c * step, h);
      ctx.stroke();

      // Stitch dashes
      ctx.strokeStyle = 'rgba(232,216,196,0.42)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(c * step - 6, 0);
      ctx.lineTo(c * step - 6, h);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(26,18,14,0.38)';
      ctx.lineWidth = 4;
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(138,138,138)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const rv = Math.round(115 + rand() * 55);
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(175,175,175)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) {
      const bv = Math.round(140 + rand() * 55);
      ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
    const cols = 4;
    const step = w / cols;
    ctx.strokeStyle = 'rgb(65,65,65)';
    ctx.lineWidth = 6;
    for (let c = 1; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * step, 0);
      ctx.lineTo(c * step, h);
      ctx.stroke();
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, 1, 1),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, 1, 1),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, 1, 1),
  };
}

export function createRubberMatTextures(anisotropy: number): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(1111);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#2d3034';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) {
      const shade = Math.round(36 + rand() * 24);
      ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
    // Subtle anti-fatigue ring border
    ctx.strokeStyle = '#3f4348';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.44, 0, Math.PI * 2);
    ctx.stroke();
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(225,225,225)';
    ctx.fillRect(0, 0, w, h);
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,128)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 10000; i++) {
      const bv = Math.round(90 + rand() * 85);
      ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, 1, 1),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, 1, 1),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, 1, 1),
  };
}

// =========================================================================
// BLOCK 4 PROCEDURAL PBR TEXTURES (DARK SLATE TILES, WALNUT, FROSTED GLASS, SPA LABELS)
// =========================================================================

export function createDarkSlateTileTextures(
  anisotropy: number,
  repeatX = 4,
  repeatY = 4
): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(1212);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#33363b';
    ctx.fillRect(0, 0, w, h);

    const cols = 4;
    const rows = 4;
    const tileW = w / cols;
    const tileH = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shift = (rand() - 0.5) * 14;
        const v = Math.round(52 + shift);
        ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
        ctx.fillRect(c * tileW + 3, r * tileH + 3, tileW - 6, tileH - 6);
      }
    }

    // Fine anti-slip mineral speckles & natural slate strata
    for (let i = 0; i < 14000; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const shade = Math.round(38 + rand() * 34);
      ctx.fillStyle = `rgba(${shade},${shade + 2},${shade + 5},0.55)`;
      ctx.fillRect(x, y, 2 + rand() * 3, 2);
    }

    // Subtle stone grout seams
    ctx.strokeStyle = '#232528';
    ctx.lineWidth = 6;
    for (let i = 0; i <= cols; i++) {
      ctx.beginPath();
      ctx.moveTo(i * tileW, 0);
      ctx.lineTo(i * tileW, h);
      ctx.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * tileH);
      ctx.lineTo(w, j * tileH);
      ctx.stroke();
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(214,214,214)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const rv = Math.round(192 + rand() * 48);
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(168,168,168)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 11000; i++) {
      const bv = Math.round(132 + rand() * 68);
      ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctx.fillRect(rand() * w, rand() * h, 3, 3);
    }
    const cols = 4;
    const rows = 4;
    const tileW = w / cols;
    const tileH = h / rows;
    ctx.strokeStyle = 'rgb(60,60,60)';
    ctx.lineWidth = 7;
    for (let i = 0; i <= cols; i++) {
      ctx.beginPath();
      ctx.moveTo(i * tileW, 0);
      ctx.lineTo(i * tileW, h);
      ctx.stroke();
    }
    for (let j = 0; j <= rows; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * tileH);
      ctx.lineTo(w, j * tileH);
      ctx.stroke();
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createWalnutGrainTextures(
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(1313);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#4e3626';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 320; i++) {
      const x = rand() * w;
      const width = 2 + rand() * 8;
      const shift = (rand() - 0.5) * 26;
      ctx.fillStyle = `rgba(${Math.round(74 + shift)},${Math.round(50 + shift * 0.7)},${Math.round(35 + shift * 0.5)},0.45)`;
      ctx.fillRect(x, 0, width, h);
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(142,142,142)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const rv = Math.round(122 + rand() * 44);
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fillRect(rand() * w, 0, 4, h);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(145,145,145)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const bv = Math.round(115 + rand() * 55);
      ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctx.fillRect(rand() * w, 0, 3, h);
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createFrostedGlassTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const rand = seededRand(1414);

  const src = createProceduralSurface(size, size, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#cad0d4');
    grad.addColorStop(0.5, '#d6dbd9');
    grad.addColorStop(1, '#c3c9cd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle frosted horizontal architectural reeds & sandblasted micro grain
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(130,140,145,0.10)';
      ctx.fillRect(0, y, w, 3);
    }
    for (let i = 0; i < 5000; i++) {
      const shade = Math.round(190 + rand() * 50);
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.22)`;
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  });

  return configureTexture(src, anisotropy, true, 1, 1);
}

export function createWovenBlanketTextures(anisotropy: number): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(1515);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#c8bfb0';
    ctx.fillRect(0, 0, w, h);

    const step = 16;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const shift = (rand() - 0.5) * 14;
        ctx.fillStyle = `rgb(${Math.round(198 + shift)},${Math.round(189 + shift)},${Math.round(174 + shift)})`;
        ctx.fillRect(x + 1, y + 1, step - 3, step - 3);
      }
    }
    // Subtle dark-taupe border stripes
    ctx.fillStyle = '#8b7e6d';
    ctx.fillRect(0, 64, w, 18);
    ctx.fillRect(0, h - 82, w, 18);
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(232,232,232)';
    ctx.fillRect(0, 0, w, h);
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(110,110,110)';
    ctx.fillRect(0, 0, w, h);
    const step = 16;
    ctx.fillStyle = 'rgb(195,195,195)';
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, 2, 2),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, 2, 2),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, 2, 2),
  };
}

export function createCareProductLabelTexture(
  kind: 'shampoo' | 'treatment' | 'oil',
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 512, (ctx, w, h) => {
    const palette = {
      shampoo: { bg: '#ede5d8', band: '#4a382c', title: 'シャンプー', sub: 'AMINO SCALP WASH', note: '胺基酸舒緩洗髮精' },
      treatment: { bg: '#e8eae4', band: '#46584b', title: 'トリートメント', sub: 'DEEP REPAIR MASK', note: '深層修護保濕髮膜' },
      oil: { bg: '#efe4d4', band: '#734b2c', title: 'ヘッドスパオイル', sub: 'BOTANICAL OIL', note: '草本頭皮養護精油' },
    }[kind];

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = palette.band;
    ctx.fillRect(0, 0, w, 96);
    ctx.fillRect(0, h - 54, w, 54);

    ctx.fillStyle = '#f3ece2';
    ctx.textAlign = 'center';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HAIR SALON SAKURA', w / 2, 58);

    ctx.fillStyle = '#2b221c';
    ctx.font = '700 44px "Noto Serif JP", serif';
    ctx.fillText(palette.title, w / 2, 215);

    ctx.fillStyle = '#5c4d42';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(palette.sub, w / 2, 285);

    ctx.fillStyle = '#756458';
    ctx.font = '600 26px "Noto Sans TC", sans-serif';
    ctx.fillText(palette.note, w / 2, 365);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createSteamerDisplayTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#152024';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3d6166';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#9dd4cf';
    ctx.textAlign = 'left';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('NANO MIST SCALP SPA', 34, 58);

    ctx.fillStyle = '#e7f4f2';
    ctx.font = '700 62px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('42°C', 34, 152);

    ctx.fillStyle = '#c5dbd8';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TIMER  15:00', 225, 146);

    ctx.fillStyle = '#9ac0b8';
    ctx.font = '500 22px "Noto Sans TC", sans-serif';
    ctx.fillText('微霧補水 · 頭皮毛孔深層軟化中', 34, 212);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// =========================================================================
// BLOCK 5 PROCEDURAL PBR TEXTURES (DARK QUARTZ, COLOR SWATCH WALL & DIGITAL READOUTS)
// =========================================================================

export function createDarkQuartzTextures(
  anisotropy: number,
  repeatX = 2,
  repeatY = 1
): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(1616);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#3b3e42';
    ctx.fillRect(0, 0, w, h);

    // Fine mineral quartz flecks & subtle dark mineral veining
    for (let i = 0; i < 16000; i++) {
      const shade = Math.round(44 + rand() * 44);
      ctx.fillStyle = `rgba(${shade},${shade + 1},${shade + 3},0.48)`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 2, 2);
    }
    ctx.strokeStyle = 'rgba(130, 134, 140, 0.14)';
    ctx.lineWidth = 2;
    for (let v = 0; v < 14; v++) {
      let x = rand() * w;
      let y = rand() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rand() - 0.3) * 140;
        y += (rand() - 0.5) * 90;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(112,112,112)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 7000; i++) {
      const rv = Math.round(92 + rand() * 46);
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(138,138,138)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8000; i++) {
      const bv = Math.round(122 + rand() * 34);
      ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctx.fillRect(rand() * w, rand() * h, 2, 2);
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createFashionColorWallTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const src = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#ece5da';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#bfa88a';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Header
    ctx.fillStyle = '#2d241e';
    ctx.textAlign = 'center';
    ctx.font = '700 44px "Noto Serif JP", serif';
    ctx.fillText('FASHION HAIR COLOR CHART', w / 2, 92);

    ctx.fillStyle = '#6f5c4d';
    ctx.font = '600 24px "Noto Sans TC", sans-serif';
    ctx.fillText('時尚髮色色卡牆 · 色度對照表（TONE LEVEL 5 – 13）', w / 2, 138);

    // 4 Signature Color Families
    const families = [
      { jp: 'アッシュグレー', zh: '霧感亞麻灰', code: 'ASH-09', colors: ['#7d8287', '#676d73', '#52575d'] },
      { jp: 'ミルクティーベージュ', zh: '透明感奶茶米棕', code: 'MTB-11', colors: ['#bca891', '#a59077', '#8c7760'] },
      { jp: 'ピンクブラウン', zh: '櫻花粉調暖棕', code: 'PKB-08', colors: ['#9d6f74', '#865b60', '#6d474c'] },
      { jp: 'ダークチョコ', zh: '深焙濃郁可可棕', code: 'DKC-05', colors: ['#4f372b', '#3d2a20', '#2b1d16'] },
    ];

    families.forEach((fam, idx) => {
      const y = 185 + idx * 145;
      ctx.fillStyle = '#f5efe6';
      ctx.fillRect(50, y, w - 100, 122);
      ctx.strokeStyle = '#d3c5b4';
      ctx.lineWidth = 2;
      ctx.strokeRect(50, y, w - 100, 122);

      // 3 Hair Swatch Tone Chips per family
      fam.colors.forEach((hex, cIdx) => {
        const sx = 76 + cIdx * 92;
        ctx.fillStyle = hex;
        ctx.fillRect(sx, y + 18, 74, 86);
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.strokeRect(sx, y + 18, 74, 86);
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = '#2d231c';
      ctx.font = '700 32px "Noto Serif JP", serif';
      ctx.fillText(fam.jp, 380, y + 54);

      ctx.fillStyle = '#6c5849';
      ctx.font = '600 24px "Noto Sans TC", sans-serif';
      ctx.fillText(fam.zh, 380, y + 96);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#8b6a50';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(fam.code, w - 76, y + 72);
    });

    // Tone Level Scale Bar at Bottom (Lv.5 to Lv.13)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#332821';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BRIGHTNESS TONE SCALE', 54, 804);

    const levels = [
      { lv: 'Lv.5', hex: '#2f2018' },
      { lv: 'Lv.7', hex: '#523828' },
      { lv: 'Lv.9', hex: '#7a5a42' },
      { lv: 'Lv.11', hex: '#a68768' },
      { lv: 'Lv.13', hex: '#cab08d' },
    ];
    levels.forEach((item, i) => {
      const bx = 54 + i * 184;
      ctx.fillStyle = item.hex;
      ctx.fillRect(bx, 824, 168, 68);
      ctx.fillStyle = '#2b221c';
      ctx.textAlign = 'center';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.lv, bx + 84, 924);
    });
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createDigitalDisplayReadoutTexture(
  title: string,
  value: string,
  subtitle: string,
  accentHex: string,
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#14171a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = accentHex;
    ctx.textAlign = 'left';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, 32, 58);

    ctx.fillStyle = '#edf2f5';
    ctx.font = '700 84px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(value, 32, 166);

    ctx.fillStyle = '#9aa8b2';
    ctx.font = '600 22px "Noto Sans TC", sans-serif';
    ctx.fillText(subtitle, 32, 218);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createDeveloperBottleLabelTexture(
  percent: '3%' | '6%',
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e5ded2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = percent === '6%' ? '#6d4039' : '#3d4f58';
    ctx.fillRect(0, 0, w, 58);

    ctx.fillStyle = '#f5eee4';
    ctx.textAlign = 'center';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('OXIDANT CREAM', w / 2, 36);

    ctx.fillStyle = '#26211e';
    ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(percent, w / 2, 148);

    ctx.fillStyle = '#5a5047';
    ctx.font = '600 20px "Noto Sans TC", sans-serif';
    ctx.fillText('雙氧乳調和劑', w / 2, 206);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// =========================================================================
// BLOCK 6 PROCEDURAL PBR TEXTURES (RETAIL LABELS, PARQUET INLAY, FRAGRANCE CARDS)
// =========================================================================

export function createParquetInlayTextures(
  anisotropy: number,
  repeatX = 2,
  repeatY = 3
): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(1818);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#c5a57f';
    ctx.fillRect(0, 0, w, h);

    const cols = 8;
    const rows = 16;
    const cellW = w / cols;
    const cellH = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shift = (rand() - 0.5) * 18;
        const rv = Math.round(196 + shift);
        const gv = Math.round(162 + shift * 0.85);
        const bv = Math.round(123 + shift * 0.72);
        ctx.fillStyle = `rgb(${rv},${gv},${bv})`;
        ctx.fillRect(c * cellW + 1, r * cellH + 1, cellW - 2, cellH - 2);
      }
    }

    // Subtle oak grain lines
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = 'rgba(130,92,56,0.12)';
      ctx.fillRect(rand() * w, rand() * h, 14 + rand() * 32, 2);
    }

    ctx.strokeStyle = 'rgba(105,74,45,0.28)';
    ctx.lineWidth = 2;
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cellW, 0);
      ctx.lineTo(c * cellW, h);
      ctx.stroke();
    }
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * cellH);
      ctx.lineTo(w, r * cellH);
      ctx.stroke();
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(142,142,142)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3500; i++) {
      const rv = Math.round(122 + rand() * 44);
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(155,155,155)';
    ctx.fillRect(0, 0, w, h);
    const cols = 8;
    const rows = 16;
    const cellW = w / cols;
    const cellH = h / rows;
    ctx.strokeStyle = 'rgb(88,88,88)';
    ctx.lineWidth = 3;
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cellW, 0);
      ctx.lineTo(c * cellW, h);
      ctx.stroke();
    }
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * cellH);
      ctx.lineTo(w, r * cellH);
      ctx.stroke();
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createRetailProductLabelTexture(
  kind: 'moisture-shampoo' | 'repair-treatment' | 'hair-oil' | 'styling-milk',
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 512, (ctx, w, h) => {
    const cfg = {
      'moisture-shampoo': {
        bg: '#eae2d8',
        band: '#a66d76',
        jp: 'モイスチャーシャンプー',
        en: 'AMINO MOISTURE SHAMPOO',
        zh: '胺基酸保濕修護洗髮精',
      },
      'repair-treatment': {
        bg: '#e5e7e1',
        band: '#526557',
        jp: 'リペアトリートメント',
        en: 'SILK REPAIR TREATMENT',
        zh: '深層滋養絲緞護髮膜',
      },
      'hair-oil': {
        bg: '#ece2d3',
        band: '#7d502d',
        jp: 'ヘアオイル',
        en: 'BOTANICAL GLOSS OIL',
        zh: '植萃輕盈修護護髮油',
      },
      'styling-milk': {
        bg: '#e4dfd7',
        band: '#3d3935',
        jp: 'スタイリングミルク',
        en: 'AIRY WAVE MILK',
        zh: '彈潤造型乳 · 定型噴霧',
      },
    }[kind];

    ctx.fillStyle = cfg.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = cfg.band;
    ctx.fillRect(0, 0, w, 92);
    ctx.fillRect(0, h - 48, w, 48);

    ctx.fillStyle = '#f5ede4';
    ctx.textAlign = 'center';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HAIR SALON SAKURA', w / 2, 55);

    ctx.fillStyle = '#28201b';
    ctx.font = '700 34px "Noto Serif JP", serif';
    ctx.fillText(cfg.jp, w / 2, 206);

    ctx.fillStyle = '#5c4d42';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cfg.en, w / 2, 274);

    ctx.fillStyle = '#736154';
    ctx.font = '600 25px "Noto Sans TC", sans-serif';
    ctx.fillText(cfg.zh, w / 2, 355);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createShelfPlacardTexture(
  title: string,
  subtitle: string,
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#241d19';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8a679';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#f5ede2';
    ctx.textAlign = 'center';
    ctx.font = '700 30px "Noto Sans TC", sans-serif';
    ctx.fillText(title, w / 2, 56);

    ctx.fillStyle = '#d7b996';
    ctx.font = '500 22px "Noto Sans TC", sans-serif';
    ctx.fillText(subtitle, w / 2, 98);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createFragranceCardTexture(
  scent: 'citrus' | 'white-tea' | 'sakura',
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(384, 512, (ctx, w, h) => {
    const cfg = {
      citrus: { accent: '#c98e49', jp: 'シトラスウッド', zh: '柑橘木質調', en: 'CITRUS & CEDAR', note: '清爽佛手柑與雪松氣息' },
      'white-tea': { accent: '#6b8772', jp: 'ホワイトティー', zh: '白茶花香調', en: 'WHITE TEA BLOOM', note: '柔和白茶融合茉莉清香' },
      sakura: { accent: '#c87d89', jp: 'さくらベリー', zh: '櫻花果香調', en: 'SAKURA BERRY', note: '春櫻花蜜與微甜黑醋栗' },
    }[scent];

    ctx.fillStyle = '#f1eae0';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = cfg.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    ctx.fillStyle = cfg.accent;
    ctx.fillRect(18, 18, w - 36, 72);

    ctx.fillStyle = '#faf5ee';
    ctx.textAlign = 'center';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('FRAGRANCE TESTER', w / 2, 62);

    drawSakuraPetalCluster(ctx, w / 2, 178, 42, cfg.accent);

    ctx.fillStyle = '#2c231d';
    ctx.font = '700 34px "Noto Serif JP", serif';
    ctx.fillText(cfg.jp, w / 2, 290);

    ctx.fillStyle = '#5c4b3f';
    ctx.font = '700 28px "Noto Sans TC", sans-serif';
    ctx.fillText(cfg.zh, w / 2, 344);

    ctx.fillStyle = '#8b7768';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cfg.en, w / 2, 392);

    ctx.fillStyle = '#6f5f53';
    ctx.font = '500 20px "Noto Sans TC", sans-serif';
    ctx.fillText(cfg.note, w / 2, 444);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createGiftCardTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 384, (ctx, w, h) => {
    ctx.fillStyle = '#efe7dc';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c88b94';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    drawSakuraPetalCluster(ctx, w / 2, 118, 46, '#d9939e');

    ctx.fillStyle = '#332721';
    ctx.textAlign = 'center';
    ctx.font = '700 34px "Noto Serif JP", serif';
    ctx.fillText('SAKURA GIFT COLLECTION', w / 2, 224);

    ctx.fillStyle = '#6f5b4e';
    ctx.font = '600 24px "Noto Sans TC", sans-serif';
    ctx.fillText('沙龍級洗護雙享禮盒 · 頭皮養護旅用組', w / 2, 278);

    ctx.fillStyle = '#997b68';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HAIR SALON SAKURA TOKYO', w / 2, 326);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// =========================================================================
// BLOCK 7 PROCEDURAL PBR TEXTURES (VIP CARPET, SIGNAGE, SKETCHBOOK, LOCKERS)
// =========================================================================

export function createWovenCarpetTextures(
  anisotropy: number,
  repeatX = 4,
  repeatY = 3
): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(7171);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = '#8b837b';
    ctx.fillRect(0, 0, w, h);

    // Subtle woven warp & weft threads in warm taupe-gray
    const step = 8;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const checker = ((x / step) + (y / step)) % 2 === 0;
        const n = (rand() - 0.5) * 14;
        const base = checker ? 138 : 129;
        const r = Math.round(base + n + 6);
        const g = Math.round(base + n);
        const b = Math.round(base + n - 7);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, step - 1, step - 1);
      }
    }

    // Soft organic tonal variation bands
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(220,210,198,0.05)' : 'rgba(65,58,52,0.05)';
      ctx.fillRect(rand() * w, rand() * h, 40 + rand() * 80, 6 + rand() * 12);
    }
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(225,225,225)';
    ctx.fillRect(0, 0, w, h);
    const step = 8;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const v = Math.round(212 + rand() * 34);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, step - 1, step - 1);
      }
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,128)';
    ctx.fillRect(0, 0, w, h);
    const step = 8;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const checker = ((x / step) + (y / step)) % 2 === 0;
        const v = checker ? 168 : 96;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, repeatX, repeatY),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, repeatX, repeatY),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, repeatX, repeatY),
  };
}

export function createVipDoorPlaqueTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#261e1a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#c8a36f';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    drawSakuraPetalCluster(ctx, 84, 128, 30, '#d996a0');

    ctx.fillStyle = '#e7c694';
    ctx.textAlign = 'center';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VIP PRIVATE SUITE', 292, 98);

    ctx.fillStyle = '#f5ede2';
    ctx.font = '700 44px "Noto Serif JP", serif';
    ctx.fillText('特別個室', 292, 162);

    ctx.fillStyle = '#bba894';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HAIR SALON SAKURA · BY RESERVATION', 292, 206);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createStaffDoorPlaqueTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 224, (ctx, w, h) => {
    ctx.fillStyle = '#2d2825';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9b8d7e';
    ctx.lineWidth = 5;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = '#d4c3b0';
    ctx.textAlign = 'center';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('STAFF ONLY · PREP ROOM', w / 2, 82);

    ctx.fillStyle = '#f2eae0';
    ctx.font = '700 38px "Noto Serif JP", serif';
    ctx.fillText('準備室・スタッフルーム', w / 2, 146);

    ctx.fillStyle = '#a79889';
    ctx.font = '500 18px "Noto Sans TC", sans-serif';
    ctx.fillText('造型師休息與技術研習準備室', w / 2, 188);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createDesignNotebookTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 384, (ctx, w, h) => {
    // Open two-page sketchbook spread
    ctx.fillStyle = '#efe8db';
    ctx.fillRect(0, 0, w, h);

    // Center spine shadow
    const grad = ctx.createLinearGradient(w / 2 - 18, 0, w / 2 + 18, 0);
    grad.addColorStop(0, 'rgba(60,45,35,0)');
    grad.addColorStop(0.5, 'rgba(60,45,35,0.22)');
    grad.addColorStop(1, 'rgba(60,45,35,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(w / 2 - 18, 0, 36, h);

    // Left page: Layer cut head silhouette diagram
    ctx.strokeStyle = '#5c4b3e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(128, 165, 58, 72, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Sectioning guide lines
    ctx.strokeStyle = '#b46f79';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(64, 155);
    ctx.lineTo(192, 155);
    ctx.moveTo(128, 86);
    ctx.lineTo(128, 250);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#332820';
    ctx.font = '700 20px "Noto Serif JP", serif';
    ctx.fillText('デザインノート', 40, 48);
    ctx.fillStyle = '#6c5a4d';
    ctx.font = '600 15px "Noto Sans TC", sans-serif';
    ctx.fillText('前髪・鎖骨レイヤー設計圖', 36, 286);
    ctx.fillText('角度 45° / 毛量調整 -15%', 36, 316);

    // Right page: Ruled checklist & color notes
    ctx.strokeStyle = 'rgba(130,115,98,0.32)';
    ctx.lineWidth = 1.5;
    for (let y = 74; y < 340; y += 30) {
      ctx.beginPath();
      ctx.moveTo(284, y);
      ctx.lineTo(482, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#3d3027';
    ctx.font = '700 18px "Noto Sans TC", sans-serif';
    ctx.fillText('VIP 客戶造型備忘', 288, 52);
    ctx.font = '500 15px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#58493d';
    ctx.fillText('• 溫水 38°C ＋ 櫻花精油 SPA', 288, 98);
    ctx.fillText('• 髮尾輕盈層次修剪 + 內彎', 288, 128);
    ctx.fillText('• 配方：奶茶棕 45g + 3% 雙氧', 288, 158);
    ctx.fillText('• 備品確認：剪刀・夾子・熱毛巾', 288, 188);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createLockerNameplateTexture(
  code: string,
  staffName: string,
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#25211e';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c5a474';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = '#e7c694';
    ctx.textAlign = 'center';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(code, 48, 58);

    ctx.fillStyle = '#f2ebe1';
    ctx.font = '700 28px "Noto Serif JP", serif';
    ctx.fillText(staffName, 162, 58);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createVipMagazineTexture(
  title: string,
  subtitle: string,
  accent: string,
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(384, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ebe4da';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(24, 24, w - 48, 96);

    ctx.fillStyle = '#faf5ee';
    ctx.textAlign = 'center';
    ctx.font = '700 32px "Noto Serif JP", serif';
    ctx.fillText(title, w / 2, 86);

    ctx.fillStyle = '#40342c';
    ctx.font = '600 22px "Noto Sans TC", sans-serif';
    ctx.fillText(subtitle, w / 2, 166);

    // Editorial silhouette card graphic
    ctx.fillStyle = '#d6c8b8';
    ctx.fillRect(54, 198, w - 108, 224);
    drawSakuraPetalCluster(ctx, w / 2, 310, 52, accent);

    ctx.fillStyle = '#6f5f52';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('AUTUMN / WINTER HAIR COLLECTION', w / 2, 466);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// =========================================================================
// BLOCK 8 & FULL-SALON POLISH TEXTURES (RESTROOM, LAUNDRY, TOWELS, HOTSPOTS)
// =========================================================================

export function createCottonTowelTextures(
  baseRgb: [number, number, number],
  anisotropy: number
): PBRTextureSet {
  const size = 1024;
  const rand = seededRand(8181 + baseRgb[0]);

  const colorSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
    ctx.fillRect(0, 0, w, h);

    // Fine terrycloth loops
    const step = 6;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const shift = (rand() - 0.5) * 18;
        const r = Math.max(0, Math.min(255, Math.round(baseRgb[0] + shift)));
        const g = Math.max(0, Math.min(255, Math.round(baseRgb[1] + shift)));
        const b = Math.max(0, Math.min(255, Math.round(baseRgb[2] + shift)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, step - 1, step - 1);
      }
    }

    // Subtle woven dobby border stripe near edge
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, 72, w, 16);
    ctx.fillRect(0, 100, w, 8);
  });

  const roughSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(236,236,236)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const rv = Math.round(218 + rand() * 34);
      ctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      ctx.fillRect(rand() * w, rand() * h, 4, 4);
    }
  });

  const bumpSrc = createProceduralSurface(size, size, (ctx, w, h) => {
    ctx.fillStyle = 'rgb(128,128,128)';
    ctx.fillRect(0, 0, w, h);
    const step = 6;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const bv = Math.round(100 + rand() * 110);
        ctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  });

  return {
    map: configureTexture(colorSrc, anisotropy, true, 1, 1),
    roughnessMap: configureTexture(roughSrc, anisotropy, false, 1, 1),
    bumpMap: configureTexture(bumpSrc, anisotropy, false, 1, 1),
  };
}

export function createRestroomPlaqueTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 224, (ctx, w, h) => {
    ctx.fillStyle = '#241e1a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8a675';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Minimal geometric restroom silhouette icon on left
    ctx.fillStyle = '#e7c99b';
    ctx.beginPath();
    ctx.arc(84, 78, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(66, 102, 36, 56, 10);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4ece1';
    ctx.font = '700 48px "Noto Serif JP", serif';
    ctx.fillText('お手洗い', 302, 104);

    ctx.fillStyle = '#d3b68e';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('RESTROOM · POWDER ROOM', 302, 152);

    ctx.fillStyle = '#9f9081';
    ctx.font = '500 18px "Noto Sans TC", sans-serif';
    ctx.fillText('內側連通後場毛巾洗滌間', 302, 188);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createLaundryPlaqueTexture(anisotropy: number): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#262320';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9db2b8';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#edf1f2';
    ctx.font = '700 34px "Noto Serif JP", serif';
    ctx.fillText('タオルランドリー室', w / 2, 76);

    ctx.fillStyle = '#adc4cb';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('BACKYARD TOWEL LAUNDRY', w / 2, 122);

    ctx.fillStyle = '#98a1a4';
    ctx.font = '500 18px "Noto Sans TC", sans-serif';
    ctx.fillText('高溫殺菌洗烘 · 沙龍熱毛巾整備區', w / 2, 158);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createDetergentBottleLabelTexture(
  kind: 'detergent' | 'softener',
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(256, 256, (ctx, w, h) => {
    const isDet = kind === 'detergent';
    ctx.fillStyle = '#e7e1d7';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = isDet ? '#4c6773' : '#8a6970';
    ctx.fillRect(0, 0, w, 62);

    ctx.fillStyle = '#f5f0e8';
    ctx.textAlign = 'center';
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(isDet ? 'SALON WASH' : 'SOFTENER', w / 2, 39);

    ctx.fillStyle = '#25211e';
    ctx.font = '700 32px "Noto Serif JP", serif';
    ctx.fillText(isDet ? '抗菌洗剤' : '柔軟剤', w / 2, 134);

    ctx.fillStyle = '#5e534a';
    ctx.font = '600 19px "Noto Sans TC", sans-serif';
    ctx.fillText(isDet ? '沙龍毛巾專用' : '純棉蓬鬆柔衣精', w / 2, 192);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const src = createProceduralSurface(128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, w * 0.48);
    grad.addColorStop(0, 'rgba(12, 9, 7, 0.44)');
    grad.addColorStop(0.55, 'rgba(12, 9, 7, 0.20)');
    grad.addColorStop(1, 'rgba(12, 9, 7, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
  const tex = configureTexture(src, 1, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createTourHotspotBadgeTexture(
  code: string,
  jpTitle: string,
  zhSubtitle: string,
  anisotropy: number
): THREE.CanvasTexture {
  const src = createProceduralSurface(512, 160, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    // Dark espresso architectural plaque with subtle sakura rose accent border
    ctx.fillStyle = 'rgba(24, 19, 17, 0.94)';
    ctx.beginPath();
    ctx.roundRect(8, 8, w - 16, h - 16, 28);
    ctx.fill();

    ctx.strokeStyle = '#d98c98';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(8, 8, w - 16, h - 16, 28);
    ctx.stroke();

    // Numbered circular pill on left
    ctx.fillStyle = '#d98c98';
    ctx.beginPath();
    ctx.arc(68, h / 2, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1b1413';
    ctx.textAlign = 'center';
    ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(code, 68, h / 2 + 10);

    // Japanese title & Traditional Chinese hint
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8f0e6';
    ctx.font = '700 31px "Noto Serif JP", serif';
    ctx.fillText(jpTitle, 122, 68);

    ctx.fillStyle = '#d8c2b2';
    ctx.font = '600 22px "Noto Sans TC", sans-serif';
    ctx.fillText(zhSubtitle, 122, 114);
  });

  const tex = configureTexture(src, anisotropy, true, 1, 1);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

