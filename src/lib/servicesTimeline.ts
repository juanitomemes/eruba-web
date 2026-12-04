/**
 * Sequential service progression timeline for Chapter 05 (Servicios).
 *
 * Operates strictly in local services progress domain [0, 1].
 * Deterministic and reversible across forward and reverse scroll without autoplay
 * or independent scroll capture.
 */

import type { ServiceId } from "@/lib/drillingContent";
import { interval } from "@/lib/drillingTimeline";

export const SERVICE_IDS: readonly ServiceId[] = [
  "drilling",
  "maintenance",
  "consulting",
  "drilling_training",
  "safety_training",
] as const;

export interface ServiceTimelineRange {
  readonly start: number;
  readonly end: number;
}

/**
 * Local services progress [0, 1] allocation.
 * Perforación receives the highest commercial exposure (0.24),
 * followed by balanced intervals (0.16 each) for the remaining four services.
 */
export const SERVICES_TIMELINE_RANGES = {
  chapterIntro: { start: 0.0, end: 0.12 },
  services: {
    drilling: { start: 0.12, end: 0.36 },
    maintenance: { start: 0.36, end: 0.52 },
    consulting: { start: 0.52, end: 0.68 },
    drilling_training: { start: 0.68, end: 0.84 },
    safety_training: { start: 0.84, end: 1.0 },
  } as Record<ServiceId, ServiceTimelineRange>,
} as const;

/**
 * Transition ramp inside each service slot so consecutive cards fade cleanly
 * without abrupt snaps or text overlap.
 */
export const SERVICE_TRANSITION_WINDOW = 0.035;

const clamp01 = (val: number) =>
  Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : 0;

/**
 * Returns the active service identifier for a given local services progress [0, 1],
 * or null while the chapter introduction is entering prior to the first service.
 */
export function getActiveServiceId(servicesProgress: number): ServiceId | null {
  const s = clamp01(servicesProgress);
  if (s < SERVICES_TIMELINE_RANGES.services.drilling.start) {
    return null;
  }

  for (let i = SERVICE_IDS.length - 1; i >= 0; i--) {
    const id = SERVICE_IDS[i];
    if (s >= SERVICES_TIMELINE_RANGES.services[id].start) {
      return id;
    }
  }

  return "drilling";
}

/**
 * Computes visual opacity [0, 1] for a specific service item.
 * The last service (safety_training) remains visible at endpoint (s = 1.0).
 */
export function getServiceItemOpacity(
  serviceId: ServiceId,
  servicesProgress: number
): number {
  const s = clamp01(servicesProgress);
  const range = SERVICES_TIMELINE_RANGES.services[serviceId];
  const fade = SERVICE_TRANSITION_WINDOW;

  const fadeIn = interval(s, range.start, range.start + fade);
  if (serviceId === "safety_training") {
    return fadeIn;
  }

  const fadeOut = interval(s, range.end - fade, range.end);
  return fadeIn * (1 - fadeOut);
}

export type ServicesVisibilityMap = Record<ServiceId, number>;

export interface ServicesProgressionState {
  readonly activeServiceId: ServiceId | null;
  readonly activeIndex: number;
  readonly opacities: ServicesVisibilityMap;
}

/**
 * Evaluates full sequential presentation state for Chapter 05 at a given local progress.
 */
export function getServicesProgressionState(
  servicesProgress: number
): ServicesProgressionState {
  const s = clamp01(servicesProgress);
  const activeServiceId = getActiveServiceId(s);
  const activeIndex = activeServiceId
    ? SERVICE_IDS.indexOf(activeServiceId)
    : -1;

  return {
    activeServiceId,
    activeIndex,
    opacities: {
      drilling: getServiceItemOpacity("drilling", s),
      maintenance: getServiceItemOpacity("maintenance", s),
      consulting: getServiceItemOpacity("consulting", s),
      drilling_training: getServiceItemOpacity("drilling_training", s),
      safety_training: getServiceItemOpacity("safety_training", s),
    },
  };
}
