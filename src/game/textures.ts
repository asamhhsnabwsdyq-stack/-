import * as THREE from 'three';

/**
 * Procedural PBR CanvasTexture builders — zero external assets, zero 404s.
 * Color textures use SRGBColorSpace and max anisotropy.
 */

export function createFloorTexture(
  accentHex: string,
  secondaryHex: string,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Dark slate base
  ctx.fillStyle = '#0c1222';
  ctx.fillRect(0, 0, size, size);

  // Subtle tile noise
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 14 + Math.floor(Math.random() * 14);
    ctx.fillStyle = `rgba(${v + 8}, ${v + 12}, ${v + 24}, 0.22)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Architectural slab grid
  const step = size / 8;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Subtle radial geometry inlay at center
  const cx = size / 2;
  const cy = size / 2;
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 3;
  [140, 230, 320, 410].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.strokeStyle = secondaryHex;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 2;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120);
    ctx.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Roughness map (glossy center conduits, matte stone outside)
  const rc = document.createElement('canvas');
  rc.width = 512;
  rc.height = 512;
  const rctx = rc.getContext('2d')!;
  rctx.fillStyle = '#9a9a9a';
  rctx.fillRect(0, 0, 512, 512);
  rctx.strokeStyle = '#383838';
  rctx.lineWidth = 4;
  [70, 115, 160, 205].forEach((r) => {
    rctx.beginPath();
    rctx.arc(256, 256, r, 0, Math.PI * 2);
    rctx.stroke();
  });

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap };
}

export function createBrushedMetalTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const a = (Math.sin(y * 1.7) * 0.5 + 0.5) * 0.08 + Math.random() * 0.04;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLabelBadgeTexture(
  text: string,
  bgHex: string,
  fgHex: string,
  ringHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = ringHex;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.43, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = fgHex;
  ctx.font = 'bold 124px "Oxanium", "JetBrains Mono", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size / 2, size / 2 + 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createDecoyButtonTexture(
  label: string,
  accent: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, 240);
  grad.addColorStop(0, '#ff6b6b');
  grad.addColorStop(0.55, '#c81e1e');
  grad.addColorStop(1, '#581010');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fff5f5';
  ctx.font = 'bold 64px "Oxanium", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, size / 2, size / 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.30)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export function createGlyphSymbolTexture(
  symbol: 'circle' | 'triangle' | 'square' | 'diamond' | 'hex' | 'cross',
  colorHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0d1324';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 14;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const cx = size / 2;
  const cy = size / 2;
  const r = 68;

  ctx.beginPath();
  if (symbol === 'circle') {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  } else if (symbol === 'triangle') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.92, cy + r * 0.75);
    ctx.lineTo(cx - r * 0.92, cy + r * 0.75);
    ctx.closePath();
  } else if (symbol === 'square') {
    ctx.rect(cx - r * 0.78, cy - r * 0.78, r * 1.56, r * 1.56);
  } else if (symbol === 'diamond') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
  } else if (symbol === 'hex') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else {
    ctx.moveTo(cx - r * 0.75, cy);
    ctx.lineTo(cx + r * 0.75, cy);
    ctx.moveTo(cx, cy - r * 0.75);
    ctx.lineTo(cx, cy + r * 0.75);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createUvSigilTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 195, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 145, 0, Math.PI * 2);
  ctx.stroke();

  // Star glyph inside
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * 145;
    const y = cy + Math.sin(a) * 145;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#e9d5ff';
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
