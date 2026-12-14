import * as THREE from 'three';
import type { BuildingArchetype } from '../types/github';

export interface FacadeTextureSet {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

const darkTextureCache = new Map<string, FacadeTextureSet>();
const studioTextureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Releases cached CanvasTexture GPU memory when switching GitHub profiles or unmounting.
 */
export function disposeFacadeTextureCaches(): void {
  darkTextureCache.forEach((set) => {
    set.map.dispose();
    set.emissiveMap.dispose();
  });
  darkTextureCache.clear();

  studioTextureCache.forEach((tex) => {
    tex.dispose();
  });
  studioTextureCache.clear();
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Dark cyberpunk procedural architectural curtain-wall window & server-rack textures.
 */
export function getFacadeTextures(
  archetype: BuildingArchetype,
  accentHex: string,
  variant: number
): FacadeTextureSet {
  const key = `${archetype}-${accentHex}-${variant % 3}`;
  const cached = darkTextureCache.get(key);
  if (cached) return cached;

  const W = 256;
  const H = 512;

  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = W;
  baseCanvas.height = H;
  const bCtx = baseCanvas.getContext('2d')!;

  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const eCtx = emCanvas.getContext('2d')!;

  const rand = seededRandom((variant + 1) * 7919 + archetype.length * 311);

  bCtx.fillStyle = '#070b14';
  bCtx.fillRect(0, 0, W, H);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);

  bCtx.fillStyle = '#0f172a';
  for (let x = 0; x < W; x += 32) {
    bCtx.fillRect(x, 0, 3, H);
  }

  if (archetype === 'datacenter') {
    const bayH = 26;
    for (let y = 10; y < H - 10; y += bayH) {
      bCtx.fillStyle = '#0c1322';
      bCtx.fillRect(8, y, W - 16, bayH - 6);
      bCtx.fillStyle = '#18243a';
      bCtx.fillRect(10, y + 2, W - 20, 2);

      const isLitRow = rand() > 0.25;
      if (isLitRow) {
        const barW = 28 + Math.floor(rand() * 90);
        const barX = 16 + Math.floor(rand() * (W - 40 - barW));
        eCtx.fillStyle = accentHex;
        eCtx.globalAlpha = 0.55 + rand() * 0.4;
        eCtx.fillRect(barX, y + 9, barW, 4);

        for (let lx = 18; lx < W - 20; lx += 14) {
          if (rand() > 0.58) {
            eCtx.fillStyle = rand() > 0.8 ? '#ffffff' : accentHex;
            eCtx.globalAlpha = 0.7;
            eCtx.fillRect(lx, y + 15, 4, 3);
          }
        }
        eCtx.globalAlpha = 1;
      }
    }
  } else if (archetype === 'spire' || archetype === 'halo-tower') {
    const floorH = 18;
    const cols = 8;
    const colW = (W - 24) / cols;

    for (let y = 12; y < H - 12; y += floorH) {
      bCtx.fillStyle = '#0c1528';
      bCtx.fillRect(0, y + floorH - 3, W, 3);

      const floorLitChance = rand() > 0.32 ? 0.52 : 0.14;
      for (let c = 0; c < cols; c++) {
        const wx = 12 + c * colW + 3;
        const ww = colW - 6;
        bCtx.fillStyle = '#0e1930';
        bCtx.fillRect(wx, y + 2, ww, floorH - 7);

        if (rand() < floorLitChance) {
          const warm = rand() > 0.72;
          eCtx.fillStyle = warm ? '#e2e8f0' : accentHex;
          eCtx.globalAlpha = 0.35 + rand() * 0.55;
          eCtx.fillRect(wx + 1, y + 3, ww - 2, floorH - 9);
          eCtx.globalAlpha = 1;
        }
      }
    }
  } else {
    const floorH = 22;
    for (let y = 14; y < H - 14; y += floorH) {
      bCtx.fillStyle = '#0f1c33';
      bCtx.fillRect(10, y, W - 20, floorH - 9);

      const segments = 3 + Math.floor(rand() * 3);
      const segW = (W - 28) / segments;
      for (let s = 0; s < segments; s++) {
        if (rand() > 0.42) {
          const sx = 14 + s * segW + 2;
          eCtx.fillStyle = rand() > 0.65 ? '#f8fafc' : accentHex;
          eCtx.globalAlpha = 0.32 + rand() * 0.52;
          eCtx.fillRect(sx, y + 2, segW - 6, floorH - 13);
          eCtx.globalAlpha = 1;
        }
      }
    }
  }

  const map = new THREE.CanvasTexture(baseCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.anisotropy = 4;

  const result = { map, emissiveMap };
  darkTextureCache.set(key, result);
  return result;
}

/**
 * Teenage Engineering / Braun Industrial Design physical prototype CanvasTexture:
 * Matte white ABS (#F8F9FA) or brushed anodized aluminum (#B8C0C8) with machined
 * speaker/ventilation grilles, panel seams, serial typography, and tactile accent markings.
 */
export function getStudioFacadeTexture(
  archetype: BuildingArchetype,
  accentHex: string,
  variant: number
): THREE.CanvasTexture {
  const key = `studio-${archetype}-${accentHex}-${variant % 4}`;
  const cached = studioTextureCache.get(key);
  if (cached) return cached;

  const W = 256;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const isAluminum = archetype === 'datacenter';
  const baseFill = isAluminum ? '#B8C0C8' : '#F8F9FA';
  const seamColor = isAluminum ? '#8E97A2' : '#D9DFE6';
  const recessColor = isAluminum ? '#2B2F36' : '#2E3238';

  ctx.fillStyle = baseFill;
  ctx.fillRect(0, 0, W, H);

  // Subtle brushed aluminum grain for datacenter models
  if (isAluminum) {
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    for (let y = 0; y < H; y += 3) {
      ctx.fillRect(0, y, W, 1);
    }
  }

  // Crisp precision panel border & vertical construction seam
  ctx.strokeStyle = seamColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  // Top tactile color index band (Braun / TE hardware marking)
  ctx.fillStyle = accentHex;
  ctx.fillRect(18, 22, 54, 7);

  // Micro serial stencil marking
  ctx.fillStyle = isAluminum ? '#22262C' : '#646C77';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.fillText(`MOD-${String((variant % 9) + 1).padStart(2, '0')}`, 18, 46);
  ctx.fillText(archetype === 'datacenter' ? 'ALU-02' : 'ABS-01', W - 64, 46);

  if (archetype === 'datacenter') {
    // Classic Dieter Rams / Braun perforated circular grille matrix + horizontal vents
    for (let row = 0; row < 10; row++) {
      const y = 76 + row * 24;
      for (let col = 0; col < 10; col++) {
        const x = 26 + col * 22;
        ctx.fillStyle = recessColor;
        ctx.beginPath();
        ctx.arc(x, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Lower horizontal louvered cooling slots
    for (let y = 340; y < H - 36; y += 16) {
      ctx.fillStyle = recessColor;
      ctx.fillRect(20, y, W - 40, 5);
    }
    // Tactile accent dot switch
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(W - 30, 322, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (archetype === 'spire') {
    // Architectural recessed narrow louver slits + clean floor datum lines
    for (let y = 72; y < H - 40; y += 26) {
      ctx.fillStyle = seamColor;
      ctx.fillRect(14, y, W - 28, 1.5);

      for (let col = 0; col < 6; col++) {
        const wx = 22 + col * 36;
        ctx.fillStyle = '#D5DCE4';
        ctx.fillRect(wx, y + 6, 24, 12);
        ctx.fillStyle = '#333840';
        ctx.fillRect(wx + 2, y + 8, 20, 8);
      }
    }
    // Vertical precision accent calibration bar
    ctx.fillStyle = accentHex;
    ctx.fillRect(W - 22, 72, 5, 160);
  } else {
    // Glass monolith / Halo tower: minimal architectural drafting grid & recessed vents
    for (let y = 74; y < H - 50; y += 34) {
      ctx.fillStyle = seamColor;
      ctx.fillRect(16, y, W - 32, 1.5);

      // Machined horizontal window recess
      ctx.fillStyle = '#2B3038';
      ctx.fillRect(20, y + 8, W - 70, 12);

      // Tiny accent tick on every 3rd floor
      if (Math.floor(y / 34) % 3 === 0) {
        ctx.fillStyle = accentHex;
        ctx.fillRect(W - 40, y + 8, 20, 12);
      } else {
        ctx.fillStyle = '#C9D0D9';
        ctx.fillRect(W - 40, y + 8, 20, 12);
      }
    }
  }

  // Bottom engraved calibration ruler
  ctx.fillStyle = seamColor;
  for (let x = 20; x < W - 20; x += 12) {
    const h = x % 48 === 0 ? 12 : 6;
    ctx.fillRect(x, H - 24, 1.5, h);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  studioTextureCache.set(key, texture);
  return texture;
}
