/**
 * Deterministic 3D choreography and atmospheric transition configuration for Chapter 06 (El acuífero).
 *
 * Operates strictly in local aquifer progress domain [0, 1].
 * - Strictly zero offsets / identity modifiers across continuity window [0.00, 0.10]
 *   while Services fades out, guaranteeing exact continuity at the Services -> Aquifer boundary.
 * - Pure, reversible, frozen and frame-cached outputs with zero delta-dependent drift.
 * - Reaches a rock-solid, stationary final composition across [0.75, 1.00] with zero infinite animation.
 */

export interface AquiferVector3Offset {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface AquiferLightingModifiers {
  readonly ambient: number;
  readonly key: number;
  readonly fill: number;
  readonly spot: number;
  readonly grazing: number;
}

export interface AquiferMotion {
  readonly formationReveal: number;
  readonly waterReveal: number;
  readonly terrainOffset: number;
  readonly bitOffset: number;
  readonly bitRotationOffset: number;
  readonly cameraPositionOffset: Readonly<AquiferVector3Offset>;
  readonly cameraFocusOffset: Readonly<AquiferVector3Offset>;
  readonly lightingModifiers: Readonly<AquiferLightingModifiers>;
  readonly atmosphereBlend: number;
}

/**
 * Local aquifer progress [0, 1] choreography ranges.
 * Continuity [0.00, 0.10] matches AQUIFER_TRANSITION_RANGES.servicesExit.
 */
export const AQUIFER_MOTION_RANGES = {
  continuity: { start: 0.0, end: 0.1 },
  descent: { start: 0.1, end: 0.45 },
  formationReveal: { start: 0.1, end: 0.4 },
  cameraShift: { start: 0.22, end: 0.68 },
  atmosphere: { start: 0.28, end: 0.72 },
  waterReveal: { start: 0.42, end: 0.75 },
  finalComposition: { start: 0.75, end: 1.0 },
} as const;

/**
 * Target final additive offsets applied on top of the frozen Services endpoint (p_services = 1.0).
 * All translational values are conceptual scene units, never real drilling depths.
 */
export const AQUIFER_FINAL_OFFSETS = {
  terrainOffset: 1.15,
  bitOffset: -0.14,
  bitRotationOffset: Math.PI * 0.5,
  cameraPositionOffset: { x: 0.18, y: -0.32, z: 0.55 },
  cameraFocusOffset: { x: -0.05, y: -0.42, z: 0.0 },
  lightingModifiers: {
    ambient: 1.06,
    key: 0.94,
    fill: 1.08,
    spot: 0.96,
    grazing: 1.15,
  },
} as const;

const ZERO_VEC: Readonly<AquiferVector3Offset> = Object.freeze({
  x: 0,
  y: 0,
  z: 0,
});

const IDENTITY_LIGHTING: Readonly<AquiferLightingModifiers> = Object.freeze({
  ambient: 1,
  key: 1,
  fill: 1,
  spot: 1,
  grazing: 1,
});

const INITIAL_AQUIFER_MOTION: Readonly<AquiferMotion> = Object.freeze({
  formationReveal: 0,
  waterReveal: 0,
  terrainOffset: 0,
  bitOffset: 0,
  bitRotationOffset: 0,
  cameraPositionOffset: ZERO_VEC,
  cameraFocusOffset: ZERO_VEC,
  lightingModifiers: IDENTITY_LIGHTING,
  atmosphereBlend: 0,
});

const clamp01 = (val: number) =>
  Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : 0;

function smoothStep(progress: number, from: number, to: number): number {
  if (!Number.isFinite(progress) || to <= from) return 0;
  const t = clamp01((progress - from) / (to - from));
  return t * t * (3 - 2 * t);
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function computeAquiferMotion(aquiferProgress: number): Readonly<AquiferMotion> {
  const a = clamp01(aquiferProgress);

  // Strictly preserve Services endpoint across continuity / exit window [0.00, 0.10]
  if (a <= AQUIFER_MOTION_RANGES.continuity.end) {
    return INITIAL_AQUIFER_MOTION;
  }

  const r = AQUIFER_MOTION_RANGES;
  const f = AQUIFER_FINAL_OFFSETS;

  const descent = smoothStep(a, r.descent.start, r.descent.end);
  const formationReveal = smoothStep(
    a,
    r.formationReveal.start,
    r.formationReveal.end
  );
  const cameraT = smoothStep(a, r.cameraShift.start, r.cameraShift.end);
  const atmosphereBlend = smoothStep(a, r.atmosphere.start, r.atmosphere.end);
  const waterReveal = smoothStep(a, r.waterReveal.start, r.waterReveal.end);

  return Object.freeze({
    formationReveal,
    waterReveal,
    terrainOffset: f.terrainOffset * descent,
    bitOffset: f.bitOffset * descent,
    bitRotationOffset: f.bitRotationOffset * descent,
    cameraPositionOffset: Object.freeze({
      x: f.cameraPositionOffset.x * cameraT,
      y: f.cameraPositionOffset.y * cameraT,
      z: f.cameraPositionOffset.z * cameraT,
    }),
    cameraFocusOffset: Object.freeze({
      x: f.cameraFocusOffset.x * cameraT,
      y: f.cameraFocusOffset.y * cameraT,
      z: f.cameraFocusOffset.z * cameraT,
    }),
    lightingModifiers: Object.freeze({
      ambient: lerp(1, f.lightingModifiers.ambient, atmosphereBlend),
      key: lerp(1, f.lightingModifiers.key, atmosphereBlend),
      fill: lerp(1, f.lightingModifiers.fill, atmosphereBlend),
      spot: lerp(1, f.lightingModifiers.spot, atmosphereBlend),
      grazing: lerp(1, f.lightingModifiers.grazing, atmosphereBlend),
    }),
    atmosphereBlend,
  });
}

let lastAquiferProgress = -1;
let cachedAquiferMotion: Readonly<AquiferMotion> | null = null;

/**
 * Returns frozen, frame-cached motion curves for Chapter 06 (El acuífero).
 * Shared across Ground, AquiferFormation, TriconeBit, SceneCamera, SceneLighting,
 * and AquiferVisualOverlay without duplicate calculations per frame.
 */
export function getAquiferMotion(
  aquiferProgress: number
): Readonly<AquiferMotion> {
  const safeProgress = clamp01(aquiferProgress);
  if (safeProgress === lastAquiferProgress && cachedAquiferMotion !== null) {
    return cachedAquiferMotion;
  }
  lastAquiferProgress = safeProgress;
  cachedAquiferMotion = computeAquiferMotion(safeProgress);
  return cachedAquiferMotion;
}
