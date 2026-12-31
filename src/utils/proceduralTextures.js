import * as THREE from 'three';

const cache = {};

function makeCanvas(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

export function getGrassTexture() {
  if (cache.grass) return cache.grass;
  const { canvas, ctx } = makeCanvas(256);
  ctx.fillStyle = '#235c3a';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const h = 3 + Math.random() * 6;
    ctx.strokeStyle =
      i % 3 === 0 ? '#2f7a4b' : i % 3 === 1 ? '#1a4a2e' : '#3d8c57';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 2, y - h);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 28);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.grass = tex;
  return tex;
}

export function getWoodTexture() {
  if (cache.wood) return cache.wood;
  const { canvas, ctx } = makeCanvas(256);
  ctx.fillStyle = '#6b452f';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(40,22,12,0.22)' : 'rgba(130,90,62,0.16)';
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.wood = tex;
  return tex;
}

export function getBarkTexture() {
  if (cache.bark) return cache.bark;
  const { canvas, ctx } = makeCanvas(128);
  ctx.fillStyle = '#4a3024';
  ctx.fillRect(0, 0, 128, 128);

  for (let x = 0; x < 128; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(25,14,10,0.35)' : 'rgba(95,66,50,0.25)';
    ctx.fillRect(x, 0, 2, 128);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.bark = tex;
  return tex;
}

export function getSoftGlowSprite() {
  if (cache.glow) return cache.glow;
  const { canvas, ctx } = makeCanvas(64);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,240,248,0.75)');
  grad.addColorStop(1, 'rgba(255,220,235,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.glow = tex;
  return tex;
}
