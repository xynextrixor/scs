import * as THREE from 'three';

/**
 * Deterministic PRNG for procedural textures so every reload produces
 * consistent, crisp architectural surfaces with zero external network fetches.
 */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createGrassTexture(repeatX = 28, repeatY = 22): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(101);

  ctx.fillStyle = '#5c8a47';
  ctx.fillRect(0, 0, 512, 512);

  // Broad organic tonal patches
  for (let i = 0; i < 160; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 18 + rand() * 48;
    const shade = rand() > 0.5 ? 'rgba(116, 158, 79, 0.22)' : 'rgba(63, 102, 46, 0.22)';
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine grass blade stippling
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const h = 2 + rand() * 4;
    const pick = rand();
    ctx.fillStyle =
      pick < 0.33
        ? 'rgba(138, 178, 92, 0.38)'
        : pick < 0.66
          ? 'rgba(72, 114, 52, 0.35)'
          : 'rgba(164, 184, 106, 0.22)';
    ctx.fillRect(x, y, 1.4, h);
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createSurroundingSoilTexture(repeatX = 36, repeatY = 36): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(204);

  // Subtle North Indian Indo-Gangetic plain dry meadow / earth blend outside campus
  ctx.fillStyle = '#9aa07d';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 24 + rand() * 56;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(130, 146, 102, 0.22)' : 'rgba(176, 162, 130, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 2400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(110, 122, 86, 0.25)' : 'rgba(186, 174, 145, 0.25)';
    ctx.fillRect(x, y, 2, 2);
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createAsphaltTexture(repeatX = 1, repeatY = 12): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(309);

  ctx.fillStyle = '#3b4048';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 4500; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = 42 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgba(${v}, ${v + 2}, ${v + 5}, 0.55)`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Subtle tire wear streaks
  ctx.fillStyle = 'rgba(28, 32, 37, 0.18)';
  ctx.fillRect(46, 0, 32, 256);
  ctx.fillRect(178, 0, 32, 256);

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createPaverTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(417);

  ctx.fillStyle = '#cfc4b2';
  ctx.fillRect(0, 0, 256, 256);

  const tileW = 32;
  const tileH = 16;
  for (let row = 0; row < 256 / tileH; row++) {
    const offset = (row % 2) * (tileW / 2);
    for (let col = -1; col <= 256 / tileW; col++) {
      const x = col * tileW + offset;
      const y = row * tileH;
      const tint = Math.floor((rand() - 0.5) * 18);
      const r = 210 + tint;
      const g = 197 + tint;
      const b = 178 + tint;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);
    }
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createStuccoTexture(
  baseHex = '#ede6d8',
  repeatX = 4,
  repeatY = 2,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(523);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle architectural plaster grain + faint horizontal expansion joints
  for (let i = 0; i < 3200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(92,78,60,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(110, 96, 78, 0.14)';
  ctx.lineWidth = 1;
  for (let y = 64; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createConcreteGrainTexture(
  baseHex = '#c8c4bc',
  repeatX = 3,
  repeatY = 3,
  seed = 709,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Broad subtle mineral mottling
  for (let i = 0; i < 64; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 10 + rand() * 28;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(24,28,34,0.08)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp aggregate & formwork speckles
  for (let i = 0; i < 3600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = rand() > 0.48 ? 'rgba(255,255,255,0.11)' : 'rgba(20,24,30,0.12)';
    ctx.fillRect(x, y, 1.6, 1.6);
  }

  // Subtle architectural formwork seam lines
  ctx.strokeStyle = 'rgba(24, 28, 34, 0.1)';
  ctx.lineWidth = 1;
  for (let y = 64; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createSandstoneTexture(repeatX = 3, repeatY = 2): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(613);

  // Warm Indian Dholpur sandstone ashlar blocks
  ctx.fillStyle = '#c48660';
  ctx.fillRect(0, 0, 256, 256);

  const rowH = 32;
  const colW = 64;
  for (let r = 0; r < 8; r++) {
    const offset = (r % 2) * 32;
    for (let c = -1; c <= 4; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const shift = Math.floor((rand() - 0.5) * 20);
      ctx.fillStyle = `rgb(${194 + shift}, ${131 + Math.floor(shift * 0.7)}, ${94 + Math.floor(shift * 0.6)})`;
      ctx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);
    }
  }

  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,236,214,0.1)' : 'rgba(72,38,20,0.1)';
    ctx.fillRect(rand() * 256, rand() * 256, 2, 1.5);
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createJaaliTexture(repeatX = 2, repeatY = 3): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#a85334';
  ctx.fillRect(0, 0, 256, 256);

  // Geometric modern terracotta jaali recesses
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.fillStyle = '#472215';
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 5);
      ctx.lineTo(x + step - 5, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 5);
      ctx.lineTo(x + 5, y + step / 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#cf7754';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

export function createSignTexture(
  title: string,
  subtitle: string,
  bgColor = '#1e293b',
  accentColor = '#d97706',
  textColor = '#f8fafc',
  width = 1024,
  height = 256,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural border & accent bar
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, width, Math.max(10, height * 0.06));
  ctx.fillRect(0, height - Math.max(8, height * 0.05), width, Math.max(8, height * 0.05));

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 22, width - 32, height - 44);

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const titleSize = Math.round(height * 0.28);
  ctx.font = `700 ${titleSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(title, width / 2, height * 0.42);

  if (subtitle) {
    ctx.fillStyle = '#cbd5e1';
    const subSize = Math.round(height * 0.14);
    ctx.font = `500 ${subSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(subtitle, width / 2, height * 0.72);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createDirectorySignTexture(
  heading: string,
  lines: string[],
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 0, 512, 86);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(heading, 28, 46);

  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  lines.forEach((line, idx) => {
    const y = 138 + idx * 62;
    ctx.fillStyle = idx % 2 === 0 ? '#f8fafc' : '#e2e8f0';
    ctx.fillText(line, 32, y);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(28, y + 30, 456, 2);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface SharedCampusMaterials {
  stuccoCream: THREE.MeshStandardMaterial;
  stuccoWarmWhite: THREE.MeshStandardMaterial;
  stuccoStoneGrey: THREE.MeshStandardMaterial;
  sandstone: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  jaaliTerracotta: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  concreteLight: THREE.MeshStandardMaterial;
  granitePlinth: THREE.MeshStandardMaterial;
  glassFacade: THREE.MeshPhysicalMaterial;
  glassAtrium: THREE.MeshPhysicalMaterial;
  metalCharcoal: THREE.MeshStandardMaterial;
  metalBronze: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  woodPergola: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSharedCampusMaterials(): SharedCampusMaterials {
  const stuccoCreamTex = createStuccoTexture('#f2ece1', 4, 2);
  const stuccoWhiteTex = createStuccoTexture('#f7f5f0', 4, 2);
  const stuccoGreyTex = createConcreteGrainTexture('#d4cfc5', 3, 2, 719);
  const sandstoneTex = createSandstoneTexture(3, 2);
  const terracottaTex = createConcreteGrainTexture('#b45a3c', 3, 2, 733);
  const jaaliTex = createJaaliTexture(2, 3);
  const concreteDarkTex = createConcreteGrainTexture('#5a6068', 3, 3, 743);
  const concreteLightTex = createConcreteGrainTexture('#c8c4bc', 3, 3, 751);
  const graniteTex = createConcreteGrainTexture('#4f5256', 4, 2, 761);

  const stuccoCream = new THREE.MeshStandardMaterial({
    map: stuccoCreamTex,
    roughness: 0.86,
    metalness: 0.02,
  });

  const stuccoWarmWhite = new THREE.MeshStandardMaterial({
    map: stuccoWhiteTex,
    roughness: 0.82,
    metalness: 0.02,
  });

  const stuccoStoneGrey = new THREE.MeshStandardMaterial({
    map: stuccoGreyTex,
    roughness: 0.86,
    metalness: 0.04,
  });

  const sandstone = new THREE.MeshStandardMaterial({
    map: sandstoneTex,
    roughness: 0.8,
    metalness: 0.04,
  });

  const terracotta = new THREE.MeshStandardMaterial({
    map: terracottaTex,
    roughness: 0.78,
    metalness: 0.05,
  });

  const jaaliTerracotta = new THREE.MeshStandardMaterial({
    map: jaaliTex,
    roughness: 0.76,
    metalness: 0.06,
  });

  const concreteDark = new THREE.MeshStandardMaterial({
    map: concreteDarkTex,
    roughness: 0.88,
    metalness: 0.05,
  });

  const concreteLight = new THREE.MeshStandardMaterial({
    map: concreteLightTex,
    roughness: 0.84,
    metalness: 0.04,
  });

  const granitePlinth = new THREE.MeshStandardMaterial({
    map: graniteTex,
    roughness: 0.64,
    metalness: 0.1,
  });

  const glassFacade = new THREE.MeshPhysicalMaterial({
    color: '#2d5873',
    roughness: 0.12,
    metalness: 0.2,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.35,
  });

  const glassAtrium = new THREE.MeshPhysicalMaterial({
    color: '#3f738f',
    roughness: 0.08,
    metalness: 0.18,
    reflectivity: 0.95,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.5,
  });

  const metalCharcoal = new THREE.MeshStandardMaterial({
    color: '#2c333b',
    roughness: 0.36,
    metalness: 0.78,
  });

  const metalBronze = new THREE.MeshStandardMaterial({
    color: '#7c5c3e',
    roughness: 0.34,
    metalness: 0.72,
  });

  const solarPanel = new THREE.MeshStandardMaterial({
    color: '#182b47',
    roughness: 0.22,
    metalness: 0.65,
  });

  const woodPergola = new THREE.MeshStandardMaterial({
    color: '#7d4e2d',
    roughness: 0.72,
    metalness: 0.04,
  });

  const allMaterials = [
    stuccoCream,
    stuccoWarmWhite,
    stuccoStoneGrey,
    sandstone,
    terracotta,
    jaaliTerracotta,
    concreteDark,
    concreteLight,
    granitePlinth,
    glassFacade,
    glassAtrium,
    metalCharcoal,
    metalBronze,
    solarPanel,
    woodPergola,
  ];

  const allTextures = [
    stuccoCreamTex,
    stuccoWhiteTex,
    stuccoGreyTex,
    sandstoneTex,
    terracottaTex,
    jaaliTex,
    concreteDarkTex,
    concreteLightTex,
    graniteTex,
  ];

  return {
    stuccoCream,
    stuccoWarmWhite,
    stuccoStoneGrey,
    sandstone,
    terracotta,
    jaaliTerracotta,
    concreteDark,
    concreteLight,
    granitePlinth,
    glassFacade,
    glassAtrium,
    metalCharcoal,
    metalBronze,
    solarPanel,
    woodPergola,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
