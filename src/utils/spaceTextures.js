import * as THREE from 'three';

/**
 * Generates a crisp, realistic pinpoint star sprite with soft exponential halo.
 */
export function createStarTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.12, 'rgba(241, 244, 255, 0.85)');
  grad.addColorStop(0.35, 'rgba(174, 184, 216, 0.22)');
  grad.addColorStop(1, 'rgba(5, 8, 23, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a realistic lunar surface texture with maria (dark plains) and craters.
 */
export function createMoonTexture() {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Base regolith
  ctx.fillStyle = '#b8bcc8';
  ctx.fillRect(0, 0, width, height);

  // Subtle maria (darker basaltic plains)
  for (let i = 0; i < 28; i++) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * width;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * height;
    const r = 20 + (i % 5) * 18;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(72, 76, 92, 0.45)');
    grad.addColorStop(1, 'rgba(72, 76, 92, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Craters with subtle highlight & shadow rims
  for (let i = 0; i < 160; i++) {
    const x = ((i * 193.7) % width);
    const y = ((i * 97.3) % height);
    const r = (i % 4) * 2.2 + 1.2;
    ctx.fillStyle = 'rgba(55, 58, 70, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(225, 228, 240, 0.25)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(x - 0.4, y - 0.4, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a fine-grained, realistic stellar photosphere texture with subtle plasma granulation.
 */
export function createStellarSurfaceTexture(baseHex = '#E9C878') {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Fine multi-scale convective plasma cells with soft radial gradients (no hard circles)
  for (let i = 0; i < 900; i++) {
    const x = (i * 173.3) % size;
    const y = (i * 319.7) % size;
    const r = (i % 5) * 1.4 + 2.5;
    const bright = i % 3 !== 0;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(
      0,
      bright ? 'rgba(255, 255, 255, 0.14)' : 'rgba(20, 14, 10, 0.12)'
    );
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a tapered luminous tail texture for realistic meteors and comets.
 */
export function createMeteorTailTexture() {
  const width = 256;
  const height = 32;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Horizontal fade: bright head on the right (x=width), fading tail to the left (x=0)
  const horiz = ctx.createLinearGradient(0, 0, width, 0);
  horiz.addColorStop(0, 'rgba(180, 210, 255, 0)');
  horiz.addColorStop(0.55, 'rgba(200, 224, 255, 0.22)');
  horiz.addColorStop(0.92, 'rgba(245, 250, 255, 0.85)');
  horiz.addColorStop(0.98, 'rgba(255, 255, 255, 1)');
  horiz.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = horiz;
  ctx.fillRect(0, 0, width, height);

  // Vertical soft falloff so edges are feathered, not boxy
  ctx.globalCompositeOperation = 'destination-in';
  const vert = ctx.createLinearGradient(0, 0, 0, height);
  vert.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vert.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
  vert.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = vert;
  ctx.fillRect(0, 0, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
