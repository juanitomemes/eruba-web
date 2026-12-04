import * as THREE from "three";

/**
 * Procedural deterministic material and texture system for the conceptual aquifer formation.
 *
 * Generates three correlated in-memory 512x512 textures in a single deterministic pass:
 * 1. mineralAlbedoTexture (SRGBColorSpace): Solid clastic/porous rock modulation.
 * 2. bumpTexture (NoColorSpace): Tactile mineral relief with granular pore pockets.
 * 3. waterPoreEmissiveTexture (SRGBColorSpace): Controlled, small irregular cool-toned
 *    intergranular marks representing conceptual water presence within solid rock.
 *
 * Integrity Policy:
 * - Rock remains predominantly solid mineral (not transparent, not a cavern, not fluid physics).
 * - Irregular pore marks are illustrative only and do not represent quantitative porosity.
 * - Zero external network requests, zero runtime dependencies, 100% deterministic.
 */

export const AQUIFER_TEXTURE_SIZE = 512;

function createDeterministicRandom(seed: number) {
  let s = seed >>> 0;
  return function next(): number {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface AquiferTextures {
  readonly mineralAlbedoTexture: THREE.CanvasTexture;
  readonly bumpTexture: THREE.CanvasTexture;
  readonly waterPoreEmissiveTexture: THREE.CanvasTexture;
  readonly size: number;
}

export function createAquiferTextures(): AquiferTextures | null {
  if (typeof document === "undefined") {
    return null;
  }

  const size = AQUIFER_TEXTURE_SIZE;

  const albedoCanvas = document.createElement("canvas");
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const albedoCtx = albedoCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext("2d");

  const waterCanvas = document.createElement("canvas");
  waterCanvas.width = size;
  waterCanvas.height = size;
  const waterCtx = waterCanvas.getContext("2d");

  if (!albedoCtx || !bumpCtx || !waterCtx) return null;

  const albedoImg = albedoCtx.createImageData(size, size);
  const bumpImg = bumpCtx.createImageData(size, size);
  const waterImg = waterCtx.createImageData(size, size);

  const aData = albedoImg.data;
  const bData = bumpImg.data;
  const wData = waterImg.data;

  const prng = createDeterministicRandom(91427);

  // Periodic multi-scale grids for mineral variation and irregular pore clusters
  const G = 24;
  const P = 48;
  const macroGrid = new Float32Array(G * G);
  const poreGrid = new Float32Array(P * P);

  for (let i = 0; i < G * G; i++) {
    macroGrid[i] = prng();
  }
  for (let i = 0; i < P * P; i++) {
    poreGrid[i] = prng();
  }

  const samplePeriodic = (
    grid: Float32Array,
    dim: number,
    u: number,
    v: number
  ) => {
    const gx = u * dim;
    const gy = v * dim;
    const x0 = Math.floor(gx) % dim;
    const x1 = (x0 + 1) % dim;
    const y0 = Math.floor(gy) % dim;
    const y1 = (y0 + 1) % dim;
    const fx = gx - Math.floor(gx);
    const fy = gy - Math.floor(gy);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);

    const n00 = grid[y0 * dim + x0];
    const n10 = grid[y0 * dim + x1];
    const n01 = grid[y1 * dim + x0];
    const n11 = grid[y1 * dim + x1];

    return (
      (n00 * (1 - sx) + n10 * sx) * (1 - sy) +
      (n01 * (1 - sx) + n11 * sx) * sy
    );
  };

  const PI2 = Math.PI * 2;

  for (let y = 0; y < size; y++) {
    // Canvas y=0 corresponds to UV v=1 (top seam); y=size corresponds to v=0 (bottom)
    const vFromTop = y / size;
    const v = 1 - vFromTop;

    // Keep upper transition seam dry so it merges cleanly with Layer 3 (#333d3e)
    const depthMask = Math.max(0, Math.min(1, (vFromTop - 0.14) / 0.22));

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const macro = samplePeriodic(macroGrid, G, u, v);
      const poreNoise = samplePeriodic(poreGrid, P, u * 1.5, v * 1.1);
      const finePore = samplePeriodic(
        poreGrid,
        P,
        (u * 2.7 + 0.31) % 1,
        (v * 2.3 + 0.17) % 1
      );
      const grain = prng();

      // Subtle porous sedimentary bedding wave
      const bedding =
        Math.sin((v + Math.sin(u * PI2 * 2) * 0.025) * PI2 * 12) * 0.45 +
        Math.sin((v + Math.cos(u * PI2 * 3) * 0.015) * PI2 * 26) * 0.25;

      // Irregular pore pocket mask (sparse, small, embedded in solid rock)
      const poreScore = poreNoise * 0.62 + finePore * 0.38 + bedding * 0.12;
      const isPorePocket = Math.max(0, Math.min(1, (poreScore - 0.67) / 0.14));
      const waterMark = isPorePocket * depthMask;

      // 1. Mineral Albedo (neutral-cool modulation keeping rock solidly mineral)
      const baseLum =
        224 + (macro - 0.5) * 34 + bedding * 14 + (grain - 0.5) * 16;
      const r = Math.max(
        0,
        Math.min(255, Math.round(baseLum - waterMark * 24))
      );
      const g = Math.max(
        0,
        Math.min(255, Math.round(baseLum + waterMark * 8))
      );
      const b = Math.max(
        0,
        Math.min(255, Math.round(baseLum + 6 + waterMark * 24))
      );

      aData[idx] = r;
      aData[idx + 1] = g;
      aData[idx + 2] = b;
      aData[idx + 3] = 255;

      // 2. Bump Map (recessed pore pockets + granular mineral relief)
      const bumpHeight =
        128 +
        (macro - 0.5) * 60 +
        bedding * 34 +
        (grain - 0.5) * 26 -
        isPorePocket * 42;
      const bH = Math.max(0, Math.min(255, Math.round(bumpHeight)));

      bData[idx] = bH;
      bData[idx + 1] = bH;
      bData[idx + 2] = bH;
      bData[idx + 3] = 255;

      // 3. Conceptual Water-Bearing Pore Emissive Map (restrained cool slate-blue #83b7c7)
      // Black everywhere outside pore pockets so only the embedded pores illuminate softly
      const wIntensity = waterMark * (0.65 + 0.35 * finePore);
      wData[idx] = Math.round(131 * wIntensity);
      wData[idx + 1] = Math.round(183 * wIntensity);
      wData[idx + 2] = Math.round(199 * wIntensity);
      wData[idx + 3] = 255;
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  waterCtx.putImageData(waterImg, 0, 0);

  const configureTexture = (
    canvas: HTMLCanvasElement,
    colorSpace: THREE.ColorSpace
  ) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(2.5, 1.0);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = colorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    mineralAlbedoTexture: configureTexture(albedoCanvas, THREE.SRGBColorSpace),
    bumpTexture: configureTexture(bumpCanvas, THREE.NoColorSpace),
    waterPoreEmissiveTexture: configureTexture(
      waterCanvas,
      THREE.SRGBColorSpace
    ),
    size,
  };
}

export const AQUIFER_MATERIAL_CONFIG = {
  dryRoughness: 0.92,
  wetRoughness: 0.78,
  metalness: 0.04,
  bumpScale: 0.1,
  waterAccentColor: "#83b7c7",
  waterEmissiveIntensity: 0.68,
  lineColor: "#7ea8b6",
  lineOpacityFactor: 0.3,
} as const;
