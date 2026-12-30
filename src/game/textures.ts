import * as THREE from 'three';

export interface ProceduralTexturePack {
  stoneAlbedo: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  trackAlbedo: THREE.CanvasTexture;
  trackBump: THREE.CanvasTexture;
  coinAlbedo: THREE.CanvasTexture;
  mandalaMap: THREE.CanvasTexture;
  portalMap: THREE.CanvasTexture;
  particleGlow: THREE.CanvasTexture;
  shadowBlob: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(maxAnisotropy, 8);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTexturePack {
  const disposables: THREE.Texture[] = [];

  // 1. Ancient carved stone albedo & bump
  const [sCanvas, sCtx] = makeCanvas(512, 512);
  const [sbCanvas, sbCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#5a5449';
  sCtx.fillRect(0, 0, 512, 512);
  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 4;
    const offset = r % 2 === 0 ? 0 : 64;
    const colW = 512 / cols;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const shade = 82 + ((r * 17 + c * 29) % 28);
      const warm = ((r * 11 + c * 7) % 10) - 4;
      sCtx.fillStyle = `rgb(${shade + 8 + warm}, ${shade + 2}, ${shade - 8})`;
      sCtx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      // Subtle bevel edge
      sCtx.strokeStyle = 'rgba(225, 210, 175, 0.14)';
      sCtx.lineWidth = 2;
      sCtx.strokeRect(x + 4, y + 4, colW - 8, rowH - 8);

      // Bump block
      const bVal = 155 + ((r * 13 + c * 19) % 45);
      sbCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      sbCtx.fillRect(x + 4, y + 4, colW - 8, rowH - 8);

      // Fine surface grain
      for (let i = 0; i < 18; i++) {
        const gx = x + 6 + ((i * 37 + r * 19) % Math.max(10, colW - 12));
        const gy = y + 6 + ((i * 23 + c * 13) % Math.max(10, rowH - 12));
        sCtx.fillStyle = i % 3 === 0 ? 'rgba(42, 68, 46, 0.28)' : 'rgba(30, 26, 20, 0.2)';
        sCtx.fillRect(gx, gy, 3 + (i % 5), 2 + (i % 4));
      }
    }
  }
  const stoneAlbedo = configureTexture(sCanvas, true, 2, 2, maxAnisotropy);
  const stoneBump = configureTexture(sbCanvas, false, 2, 2, maxAnisotropy);
  disposables.push(stoneAlbedo, stoneBump);

  // 2. Runner pathway texture (3 clear lanes with subtle gold inlay strips)
  const [tCanvas, tCtx] = makeCanvas(512, 512);
  const [tbCanvas, tbCtx] = makeCanvas(512, 512);
  tCtx.fillStyle = '#474238';
  tCtx.fillRect(0, 0, 512, 512);
  tbCtx.fillStyle = '#686868';
  tbCtx.fillRect(0, 0, 512, 512);

  for (let r = 0; r < 8; r++) {
    const y = r * 64;
    for (let c = 0; c < 6; c++) {
      const x = c * (512 / 6);
      const w = 512 / 6;
      const v = 72 + ((r * 23 + c * 17) % 24);
      tCtx.fillStyle = `rgb(${v + 9}, ${v + 3}, ${v - 7})`;
      tCtx.fillRect(x + 2, y + 2, w - 4, 60);
      tbCtx.fillStyle = `rgb(${160 + ((r + c) % 4) * 14},${160 + ((r + c) % 4) * 14},${160 + ((r + c) % 4) * 14})`;
      tbCtx.fillRect(x + 3, y + 3, w - 6, 58);

      // Moss peeking into slab cracks
      if ((r + c * 3) % 5 === 0) {
        tCtx.fillStyle = 'rgba(54, 92, 52, 0.55)';
        tCtx.fillRect(x + 1, y + 1, 14, 5);
      }
    }
  }
  // Subtle carved lane dividers at 1/3 and 2/3 width
  const laneXs = [512 / 3, (512 * 2) / 3];
  for (const lx of laneXs) {
    tCtx.fillStyle = 'rgba(217, 160, 54, 0.36)';
    tCtx.fillRect(lx - 3, 0, 6, 512);
    tCtx.fillStyle = 'rgba(248, 216, 142, 0.2)';
    tCtx.fillRect(lx - 1, 0, 2, 512);
  }
  // Raised weathered curb accents
  tCtx.fillStyle = '#334d36';
  tCtx.fillRect(0, 0, 16, 512);
  tCtx.fillRect(496, 0, 16, 512);
  tCtx.fillStyle = 'rgba(217, 160, 54, 0.48)';
  tCtx.fillRect(16, 0, 5, 512);
  tCtx.fillRect(491, 0, 5, 512);

  const trackAlbedo = configureTexture(tCanvas, true, 1, 1, maxAnisotropy);
  const trackBump = configureTexture(tbCanvas, false, 1, 1, maxAnisotropy);
  disposables.push(trackAlbedo, trackBump);

  // 3. Coin engraved gold texture
  const [cCanvas, cCtx] = makeCanvas(256, 256);
  const grad = cCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, '#ffe399');
  grad.addColorStop(0.6, '#e5aa35');
  grad.addColorStop(1, '#9e6814');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, 256, 256);
  cCtx.strokeStyle = '#6e450a';
  cCtx.lineWidth = 8;
  cCtx.beginPath();
  cCtx.arc(128, 128, 102, 0, Math.PI * 2);
  cCtx.stroke();
  cCtx.strokeStyle = '#fff0bf';
  cCtx.lineWidth = 4;
  cCtx.beginPath();
  cCtx.arc(128, 128, 86, 0, Math.PI * 2);
  cCtx.stroke();
  // Star diamond emblem
  cCtx.fillStyle = '#fff0bf';
  cCtx.beginPath();
  cCtx.moveTo(128, 56);
  cCtx.lineTo(150, 106);
  cCtx.lineTo(200, 128);
  cCtx.lineTo(150, 150);
  cCtx.lineTo(128, 200);
  cCtx.lineTo(106, 150);
  cCtx.lineTo(56, 128);
  cCtx.lineTo(106, 106);
  cCtx.closePath();
  cCtx.fill();
  const coinAlbedo = configureTexture(cCanvas, true, 1, 1, maxAnisotropy);
  disposables.push(coinAlbedo);

  // 4. Sacred mandala floor texture for About chamber
  const [mCanvas, mCtx] = makeCanvas(512, 512);
  mCtx.fillStyle = '#1b2620';
  mCtx.fillRect(0, 0, 512, 512);
  mCtx.translate(256, 256);
  mCtx.strokeStyle = '#e5b046';
  mCtx.lineWidth = 5;
  [225, 195, 140, 88].forEach((radius, idx) => {
    mCtx.globalAlpha = 0.85 - idx * 0.12;
    mCtx.beginPath();
    mCtx.arc(0, 0, radius, 0, Math.PI * 2);
    mCtx.stroke();
  });
  mCtx.globalAlpha = 0.8;
  for (let i = 0; i < 12; i++) {
    mCtx.save();
    mCtx.rotate((Math.PI * 2 * i) / 12);
    mCtx.beginPath();
    mCtx.moveTo(88, 0);
    mCtx.lineTo(140, 16);
    mCtx.lineTo(195, 0);
    mCtx.lineTo(140, -16);
    mCtx.closePath();
    mCtx.stroke();
    mCtx.restore();
  }
  const mandalaMap = configureTexture(mCanvas, true, 1, 1, maxAnisotropy);
  disposables.push(mandalaMap);

  // 5. Portal vortex swirl texture
  const [pCanvas, pCtx] = makeCanvas(512, 512);
  const pGrad = pCtx.createRadialGradient(256, 256, 10, 256, 256, 256);
  pGrad.addColorStop(0, '#fff7d6');
  pGrad.addColorStop(0.28, '#f0be59');
  pGrad.addColorStop(0.58, '#289e78');
  pGrad.addColorStop(0.85, '#113a2d');
  pGrad.addColorStop(1, 'rgba(13, 21, 17, 0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 512, 512);
  pCtx.save();
  pCtx.translate(256, 256);
  for (let i = 0; i < 16; i++) {
    pCtx.rotate((Math.PI * 2) / 16);
    pCtx.strokeStyle = i % 2 === 0 ? 'rgba(255, 232, 168, 0.45)' : 'rgba(104, 240, 190, 0.35)';
    pCtx.lineWidth = 4;
    pCtx.beginPath();
    pCtx.arc(48, 0, 90, 0.1, Math.PI * 0.9);
    pCtx.stroke();
  }
  pCtx.restore();
  const portalMap = configureTexture(pCanvas, true, 1, 1, maxAnisotropy);
  portalMap.wrapS = THREE.ClampToEdgeWrapping;
  portalMap.wrapT = THREE.ClampToEdgeWrapping;
  disposables.push(portalMap);

  // 6. Soft particle glow texture
  const [gCanvas, gCtx] = makeCanvas(128, 128);
  const gg = gCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  gg.addColorStop(0, 'rgba(255,255,255,1)');
  gg.addColorStop(0.35, 'rgba(255,220,140,0.75)');
  gg.addColorStop(1, 'rgba(255,140,40,0)');
  gCtx.fillStyle = gg;
  gCtx.fillRect(0, 0, 128, 128);
  const particleGlow = new THREE.CanvasTexture(gCanvas);
  particleGlow.colorSpace = THREE.SRGBColorSpace;
  disposables.push(particleGlow);

  // 7. Radial contact shadow texture
  const [shCanvas, shCtx] = makeCanvas(128, 128);
  const shg = shCtx.createRadialGradient(64, 64, 4, 64, 64, 60);
  shg.addColorStop(0, 'rgba(0,0,0,0.68)');
  shg.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  shg.addColorStop(1, 'rgba(0,0,0,0)');
  shCtx.fillStyle = shg;
  shCtx.fillRect(0, 0, 128, 128);
  const shadowBlob = new THREE.CanvasTexture(shCanvas);
  disposables.push(shadowBlob);

  return {
    stoneAlbedo,
    stoneBump,
    trackAlbedo,
    trackBump,
    coinAlbedo,
    mandalaMap,
    portalMap,
    particleGlow,
    shadowBlob,
    dispose: () => disposables.forEach((t) => t.dispose()),
  };
}

export function createSkillBadgeTexture(name: string, category: string, color: string, accent: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 96, 10, 128, 128, 130);
  grad.addColorStop(0, '#2a332d');
  grad.addColorStop(0.65, '#151f19');
  grad.addColorStop(1, '#0b100d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Colored crest band
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 98, 0, Math.PI * 2);
  ctx.stroke();

  // Name
  ctx.fillStyle = '#fff5dc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const words = name.split(' ');
  if (words.length >= 2 && name.length > 10) {
    ctx.font = 'bold 26px "Cinzel", Georgia, serif';
    ctx.fillText(words.slice(0, Math.ceil(words.length / 2)).join(' '), 128, 106);
    ctx.fillText(words.slice(Math.ceil(words.length / 2)).join(' '), 128, 136);
  } else {
    ctx.font = name.length > 8 ? 'bold 28px "Cinzel", Georgia, serif' : 'bold 34px "Cinzel", Georgia, serif';
    ctx.fillText(name, 128, 120);
  }

  ctx.fillStyle = accent;
  ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(category.toUpperCase(), 128, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createBookCoverTexture(title: string, color: string, accent: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 360);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 256, 360);

  // Subtle leather vignette
  const g = ctx.createRadialGradient(128, 180, 40, 128, 180, 220);
  g.addColorStop(0, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 360);

  // Gold frame borders
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, 220, 324);
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 200, 304);

  // Emblem circle
  ctx.beginPath();
  ctx.arc(128, 108, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(128, 84);
  ctx.lineTo(140, 108);
  ctx.lineTo(128, 132);
  ctx.lineTo(116, 108);
  ctx.closePath();
  ctx.fill();

  // Title text wrapped
  ctx.fillStyle = '#fdf3da';
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px "Cinzel", Georgia, serif';
  const words = title.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 17) {
      if (line) lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 5).forEach((ln, i) => {
    ctx.fillText(ln, 128, 186 + i * 24);
  });

  ctx.fillStyle = accent;
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CLICK TO INSPECT', 128, 314);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCertificateCardTexture(title: string, issuer: string, focus: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(384, 256);
  const g = ctx.createLinearGradient(0, 0, 384, 256);
  g.addColorStop(0, '#1e2b24');
  g.addColorStop(1, '#121a15');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 384, 256);

  ctx.strokeStyle = '#e5b046';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 360, 232);
  ctx.strokeStyle = 'rgba(240, 190, 89, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 340, 212);

  // Corner seal
  ctx.fillStyle = '#d9a036';
  ctx.beginPath();
  ctx.arc(192, 62, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f0be59';
  ctx.textAlign = 'center';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(issuer.toUpperCase(), 192, 102);

  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 21px "Cinzel", Georgia, serif';
  const words = title.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > 22) {
      lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 2).forEach((ln, i) => {
    ctx.fillText(ln, 192, 140 + i * 28);
  });

  ctx.fillStyle = '#c8c0ad';
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(focus, 192, 206);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
