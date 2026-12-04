/**
 * Deterministic 3D choreography and visual motion configuration for Chapter 05 (Servicios).
 *
 * Operates strictly in local services progress domain [0, 1].
 * - Zero offsets / identity modifiers prior to Services entry (s <= 0.06) to guarantee
 *   continuity at the Engineering -> Services boundary.
 * - Smooth C1 pose transitions derived from SERVICES_TIMELINE_RANGES and SERVICE_TRANSITION_WINDOW.
 * - Pure, reversible, read-only cached outputs with zero delta-dependent drift and zero angle resets.
 */

import type { ServiceId } from "@/lib/drillingContent";
import {
  SERVICES_TIMELINE_RANGES,
  SERVICE_TRANSITION_WINDOW,
  getActiveServiceId,
  getServicesProgressionState,
  type ServicesVisibilityMap,
} from "@/lib/servicesTimeline";

export interface Vector3Offset {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface ServicesLightingModifiers {
  readonly ambient: number;
  readonly key: number;
  readonly fill: number;
  readonly spot: number;
  readonly grazing: number;
}

export interface ServicesMotion {
  readonly activeServiceId: ServiceId | null;
  readonly cameraPositionOffset: Readonly<Vector3Offset>;
  readonly cameraFocusOffset: Readonly<Vector3Offset>;
  readonly bitRotationOffset: number;
  readonly lightingModifiers: Readonly<ServicesLightingModifiers>;
  readonly overlayOpacity: number;
  readonly serviceOverlayOpacities: Readonly<ServicesVisibilityMap>;
}

interface ServicePose {
  readonly camPos: Vector3Offset;
  readonly camFocus: Vector3Offset;
  readonly lighting: ServicesLightingModifiers;
}

const NEUTRAL_POSE: ServicePose = {
  camPos: { x: 0, y: 0, z: 0 },
  camFocus: { x: 0, y: 0, z: 0 },
  lighting: { ambient: 1, key: 1, fill: 1, spot: 1, grazing: 1 },
};

/**
 * Conservative, storyboard-aligned conceptual poses for the five Eru-BA service lines.
 * Applied as additive offsets over the frozen legacy subsurface endpoint (p_legacy = 1.0).
 */
export const SERVICE_POSES: Readonly<Record<ServiceId, ServicePose>> = {
  // 01. Perforación: Moderate closer framing emphasizing the metallic tricone bit
  drilling: {
    camPos: { x: -0.18, y: -0.06, z: -0.78 },
    camFocus: { x: 0.18, y: -0.02, z: 0.04 },
    lighting: { ambient: 0.96, key: 1.12, fill: 1.0, spot: 1.18, grazing: 1.05 },
  },
  // 02. Mantenimiento: Stable, balanced overview suitable for inspection framing
  maintenance: {
    camPos: { x: 0.08, y: 0.14, z: 0.18 },
    camFocus: { x: 0.04, y: 0.08, z: 0.0 },
    lighting: { ambient: 1.08, key: 1.04, fill: 1.12, spot: 0.96, grazing: 0.94 },
  },
  // 03. Consultoría e ingeniería: Slightly wider technical plate composition
  consulting: {
    camPos: { x: 0.24, y: 0.18, z: 0.55 },
    camFocus: { x: -0.08, y: 0.04, z: 0.0 },
    lighting: { ambient: 1.04, key: 0.98, fill: 1.08, spot: 0.92, grazing: 1.12 },
  },
  // 04. Entrenamientos en perforación: Subtle didactic oblique framing
  drilling_training: {
    camPos: { x: -0.28, y: 0.16, z: -0.35 },
    camFocus: { x: 0.12, y: 0.02, z: 0.04 },
    lighting: { ambient: 1.06, key: 1.08, fill: 1.1, spot: 1.08, grazing: 1.04 },
  },
  // 05. Entrenamientos en seguridad: Sober, stable closing pose preparing Phase 06
  safety_training: {
    camPos: { x: 0.0, y: 0.05, z: 0.25 },
    camFocus: { x: 0.0, y: -0.04, z: 0.0 },
    lighting: { ambient: 0.98, key: 0.96, fill: 1.02, spot: 0.94, grazing: 1.0 },
  },
} as const;

const clamp01 = (val: number) =>
  Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : 0;

function smoothStep(progress: number, from: number, to: number): number {
  if (!Number.isFinite(progress) || to <= from) return 0;
  const t = clamp01((progress - from) / (to - from));
  return t * t * (3 - 2 * t);
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function lerpPose(a: ServicePose, b: ServicePose, t: number): ServicePose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return {
    camPos: {
      x: lerp(a.camPos.x, b.camPos.x, t),
      y: lerp(a.camPos.y, b.camPos.y, t),
      z: lerp(a.camPos.z, b.camPos.z, t),
    },
    camFocus: {
      x: lerp(a.camFocus.x, b.camFocus.x, t),
      y: lerp(a.camFocus.y, b.camFocus.y, t),
      z: lerp(a.camFocus.z, b.camFocus.z, t),
    },
    lighting: {
      ambient: lerp(a.lighting.ambient, b.lighting.ambient, t),
      key: lerp(a.lighting.key, b.lighting.key, t),
      fill: lerp(a.lighting.fill, b.lighting.fill, t),
      spot: lerp(a.lighting.spot, b.lighting.spot, t),
      grazing: lerp(a.lighting.grazing, b.lighting.grazing, t),
    },
  };
}

const ZERO_OVERLAY_OPACITIES: Readonly<ServicesVisibilityMap> = Object.freeze({
  drilling: 0,
  maintenance: 0,
  consulting: 0,
  drilling_training: 0,
  safety_training: 0,
});

const INITIAL_SERVICES_MOTION: Readonly<ServicesMotion> = Object.freeze({
  activeServiceId: null,
  cameraPositionOffset: Object.freeze({ ...NEUTRAL_POSE.camPos }),
  cameraFocusOffset: Object.freeze({ ...NEUTRAL_POSE.camFocus }),
  bitRotationOffset: 0,
  lightingModifiers: Object.freeze({ ...NEUTRAL_POSE.lighting }),
  overlayOpacity: 0,
  serviceOverlayOpacities: ZERO_OVERLAY_OPACITIES,
});

/**
 * Computes deterministic, monotonic angular offset (radians) during Services.
 * Accumulates smoothly up to 2π across the chapter with zero angle resets and
 * settles cleanly at [0.94, 1.00] to prepare a stable endpoint for Chapter 06.
 */
function computeBitRotationOffset(s: number): number {
  const r = SERVICES_TIMELINE_RANGES.services;
  return (
    Math.PI * 1.25 * smoothStep(s, r.drilling.start, r.drilling.end) +
    Math.PI * 0.15 * smoothStep(s, r.maintenance.start, r.maintenance.end) +
    Math.PI *
      0.45 *
      smoothStep(s, r.drilling_training.start, r.drilling_training.end) +
    Math.PI * 0.15 * smoothStep(s, r.safety_training.start, 0.94)
  );
}

function computeServicesMotion(servicesProgress: number): ServicesMotion {
  const s = clamp01(servicesProgress);

  // Strictly zero offsets / identity modifiers before Services enters (s <= 0.06)
  if (s <= 0.06) {
    return INITIAL_SERVICES_MOTION;
  }

  const r = SERVICES_TIMELINE_RANGES.services;
  const w = SERVICE_TRANSITION_WINDOW;

  // Non-overlapping C1 transition ramps synchronized with service timeline boundaries
  const tEnterDrilling = smoothStep(s, 0.06, r.drilling.start + 0.04);
  const tMaintenance = smoothStep(
    s,
    r.maintenance.start - w,
    r.maintenance.start + w
  );
  const tConsulting = smoothStep(
    s,
    r.consulting.start - w,
    r.consulting.start + w
  );
  const tDrillingTraining = smoothStep(
    s,
    r.drilling_training.start - w,
    r.drilling_training.start + w
  );
  const tSafetyTraining = smoothStep(
    s,
    r.safety_training.start - w,
    r.safety_training.start + w
  );

  let pose = lerpPose(NEUTRAL_POSE, SERVICE_POSES.drilling, tEnterDrilling);
  pose = lerpPose(pose, SERVICE_POSES.maintenance, tMaintenance);
  pose = lerpPose(pose, SERVICE_POSES.consulting, tConsulting);
  pose = lerpPose(pose, SERVICE_POSES.drilling_training, tDrillingTraining);
  pose = lerpPose(pose, SERVICE_POSES.safety_training, tSafetyTraining);

  const progression = getServicesProgressionState(s);
  const overlayOpacity = Math.max(
    progression.opacities.drilling,
    progression.opacities.maintenance,
    progression.opacities.consulting,
    progression.opacities.drilling_training,
    progression.opacities.safety_training
  );

  return Object.freeze({
    activeServiceId: getActiveServiceId(s),
    cameraPositionOffset: Object.freeze(pose.camPos),
    cameraFocusOffset: Object.freeze(pose.camFocus),
    bitRotationOffset: computeBitRotationOffset(s),
    lightingModifiers: Object.freeze(pose.lighting),
    overlayOpacity,
    serviceOverlayOpacities: Object.freeze(progression.opacities),
  });
}

let lastServicesProgress = -1;
let cachedServicesMotion: Readonly<ServicesMotion> | null = null;

/**
 * Returns frozen, cached visual motion curves for Chapter 05 (Servicios).
 * Reuses the last frame evaluation across SceneCamera, SceneLighting, TriconeBit,
 * and ServicesVisualOverlay when local services progress is unchanged.
 */
export function getServicesMotion(
  servicesProgress: number
): Readonly<ServicesMotion> {
  const safeProgress = clamp01(servicesProgress);
  if (safeProgress === lastServicesProgress && cachedServicesMotion !== null) {
    return cachedServicesMotion;
  }
  lastServicesProgress = safeProgress;
  cachedServicesMotion = computeServicesMotion(safeProgress);
  return cachedServicesMotion;
}
