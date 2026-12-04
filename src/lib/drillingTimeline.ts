/**
 * Centralized narrative timeline definitions and progress remapping for Eru-BA Drilling Experience.
 *
 * Coordinates multi-chapter narrative progression:
 * 01. Hero [implemented]
 * 02. Inicio del pozo [implemented]
 * 03. El subsuelo [implemented]
 * 04. Ingeniería aplicada [implemented]
 * 05. Servicios [current]
 * 06. El acuífero [future]
 */

import {
  EXPERIENCE_PROFILES,
  type ExperienceProfile,
} from "@/lib/experienceProfiles";

export type ChapterId =
  | "hero"
  | "intro"
  | "subsurface"
  | "engineering"
  | "services";

export const CHAPTER_IDS: readonly ChapterId[] = [
  "hero",
  "intro",
  "subsurface",
  "engineering",
  "services",
] as const;

/**
 * Profile-specific global progress boundary separating the preserved four-chapter
 * sequence (01-04) from Chapter 05 (Servicios).
 *
 * - desktop: 450vh / 600vh = 0.7500 (preserves exact 450vh scrollable distance for ch. 01-04)
 * - compact: 380vh / 510vh ≈ 0.7451 (preserves exact 380vh scrollable distance for ch. 01-04)
 */
export const PROFILE_PREVIOUS_TIMELINE_END: Record<ExperienceProfile, number> = {
  desktop:
    EXPERIENCE_PROFILES.desktop.previousScrollableDistanceVh /
    EXPERIENCE_PROFILES.desktop.scrollableDistanceVh,
  compact:
    EXPERIENCE_PROFILES.compact.previousScrollableDistanceVh /
    EXPERIENCE_PROFILES.compact.scrollableDistanceVh,
  static: 0.75,
} as const;

export const TIMELINE_BOUNDARIES = {
  /** Default (desktop) global progress endpoint for chapters 01-04 sequence */
  previousTimelineEnd: PROFILE_PREVIOUS_TIMELINE_END.desktop,
  /** Default (desktop) global progress start for chapter 05 (Services) */
  servicesStart: PROFILE_PREVIOUS_TIMELINE_END.desktop,
  /** Global progress end for chapter 05 (Services) */
  servicesEnd: 1.0,
  /** Endpoint for legacy chapters 01-03 choreography within the previous [0, 1] domain */
  legacyEnd: 0.75,
  /** Start for chapter 04 (Engineering) within the previous [0, 1] domain */
  engineeringStart: 0.75,
  /** End for chapter 04 (Engineering) within the previous [0, 1] domain */
  engineeringEnd: 1.0,
} as const;

/**
 * Legacy narrative ranges defined in legacy progress domain [0, 1].
 */
export const LEGACY_NARRATIVE_RANGES = {
  heroFade: { start: 0.158, end: 0.259 },
  introReveal: { start: 0.281, end: 0.368 },
  introConclusion: { start: 0.468, end: 0.562 },
  introExit: { start: 0.72, end: 0.795 },
  subsurfaceReveal: { start: 0.795, end: 0.875 },
} as const;

/**
 * Transition ranges inside the preserved previous [0, 1] timeline domain (chapters 01-04).
 */
export const PREVIOUS_TIMELINE_TRANSITION_RANGES = {
  subsurfaceExit: { start: 0.74, end: 0.78 },
  engineeringEnter: { start: 0.78, end: 0.85 },
} as const;

/**
 * Transition ranges inside the local services [0, 1] domain.
 * Engineering fades out cleanly across [0.00, 0.06] so its full 4-pillar endpoint
 * at previousProgress = 1.0 is completely preserved, and Services enters across [0.06, 0.12]
 * with zero visual overlap before Service 01 (drilling) begins at 0.12.
 */
export const SERVICES_TRANSITION_RANGES = {
  engineeringExit: { start: 0.0, end: 0.06 },
  servicesEnter: { start: 0.06, end: 0.12 },
  servicesActiveThreshold: 0.06,
} as const;

/**
 * Preserved export alias for backward reference to transition ranges.
 */
export const GLOBAL_TRANSITION_RANGES = {
  subsurfaceExit: PREVIOUS_TIMELINE_TRANSITION_RANGES.subsurfaceExit,
  engineeringEnter: PREVIOUS_TIMELINE_TRANSITION_RANGES.engineeringEnter,
  engineeringExit: SERVICES_TRANSITION_RANGES.engineeringExit,
  servicesEnter: SERVICES_TRANSITION_RANGES.servicesEnter,
} as const;

/**
 * Local engineering progress [0, 1] reveal ranges for technical annotations.
 */
export const ANNOTATION_REVEAL_RANGES = {
  planning: { start: 0.2, end: 0.3 },
  analysis: { start: 0.35, end: 0.45 },
  control: { start: 0.5, end: 0.6 },
  supervision: { start: 0.65, end: 0.75 },
} as const;

/**
 * Accessibility active chapter thresholds within the previous [0, 1] timeline domain.
 */
export const ACCESSIBILITY_PREVIOUS_THRESHOLDS = {
  hero: { min: 0.0, max: 0.195 },
  intro: { min: 0.195, max: 0.57 },
  subsurface: { min: 0.57, max: 0.78 },
  engineering: { min: 0.78, max: 1.0 },
} as const;

/**
 * Desktop global accessibility chapter thresholds (governs aria-hidden and inert).
 */
export const ACCESSIBILITY_CHAPTER_THRESHOLDS = {
  hero: { min: 0.0, max: 0.195 * TIMELINE_BOUNDARIES.previousTimelineEnd },
  intro: {
    min: 0.195 * TIMELINE_BOUNDARIES.previousTimelineEnd,
    max: 0.57 * TIMELINE_BOUNDARIES.previousTimelineEnd,
  },
  subsurface: {
    min: 0.57 * TIMELINE_BOUNDARIES.previousTimelineEnd,
    max: 0.78 * TIMELINE_BOUNDARIES.previousTimelineEnd,
  },
  engineering: {
    min: 0.78 * TIMELINE_BOUNDARIES.previousTimelineEnd,
    max:
      TIMELINE_BOUNDARIES.previousTimelineEnd +
      SERVICES_TRANSITION_RANGES.servicesActiveThreshold *
        (1 - TIMELINE_BOUNDARIES.previousTimelineEnd),
  },
  services: {
    min:
      TIMELINE_BOUNDARIES.previousTimelineEnd +
      SERVICES_TRANSITION_RANGES.servicesActiveThreshold *
        (1 - TIMELINE_BOUNDARIES.previousTimelineEnd),
    max: 1.0,
  },
} as const;

export interface NarrativeTimelineChapterConfig {
  readonly id: ChapterId;
  readonly name: string;
  readonly wireframeRange: readonly [number, number];
  readonly globalActiveRange: readonly [number, number];
}

export const NarrativeTimeline: Record<
  ChapterId,
  NarrativeTimelineChapterConfig
> = {
  hero: {
    id: "hero",
    name: "Hero",
    wireframeRange: [0.0, 0.15],
    globalActiveRange: [
      ACCESSIBILITY_CHAPTER_THRESHOLDS.hero.min,
      ACCESSIBILITY_CHAPTER_THRESHOLDS.hero.max,
    ],
  },
  intro: {
    id: "intro",
    name: "Inicio del pozo",
    wireframeRange: [0.15, 0.27],
    globalActiveRange: [
      ACCESSIBILITY_CHAPTER_THRESHOLDS.intro.min,
      ACCESSIBILITY_CHAPTER_THRESHOLDS.intro.max,
    ],
  },
  subsurface: {
    id: "subsurface",
    name: "El subsuelo",
    wireframeRange: [0.27, 0.43],
    globalActiveRange: [
      ACCESSIBILITY_CHAPTER_THRESHOLDS.subsurface.min,
      ACCESSIBILITY_CHAPTER_THRESHOLDS.subsurface.max,
    ],
  },
  engineering: {
    id: "engineering",
    name: "Ingeniería aplicada",
    wireframeRange: [0.43, 0.61],
    globalActiveRange: [
      ACCESSIBILITY_CHAPTER_THRESHOLDS.engineering.min,
      ACCESSIBILITY_CHAPTER_THRESHOLDS.engineering.max,
    ],
  },
  services: {
    id: "services",
    name: "Servicios",
    wireframeRange: [0.61, 0.82],
    globalActiveRange: [
      ACCESSIBILITY_CHAPTER_THRESHOLDS.services.min,
      ACCESSIBILITY_CHAPTER_THRESHOLDS.services.max,
    ],
  },
};

const clamp01 = (val: number) =>
  Number.isFinite(val) ? Math.min(1, Math.max(0, val)) : 0;

export const interval = (progress: number, start: number, end: number): number => {
  if (!Number.isFinite(progress)) return 0;
  return end <= start
    ? progress >= end
      ? 1
      : 0
    : Math.max(0, Math.min(1, (progress - start) / (end - start)));
};

/**
 * Returns the exact global progress boundary separating Chapters 01-04 from Chapter 05
 * for the active experience profile.
 */
export function getPreviousTimelineEnd(
  profile: ExperienceProfile = "desktop"
): number {
  return PROFILE_PREVIOUS_TIMELINE_END[profile] ?? TIMELINE_BOUNDARIES.previousTimelineEnd;
}

/**
 * Remaps global normalized progress [0, 1] into the preserved Phase 04 four-chapter
 * domain [0, 1]. Clamps strictly to 1.0 once Chapter 05 begins.
 */
export function getPreviousTimelineProgress(
  globalProgress: number,
  profile: ExperienceProfile = "desktop"
): number {
  const p = clamp01(globalProgress);
  const boundary = getPreviousTimelineEnd(profile);
  if (p <= 0) return 0;
  if (p >= boundary || boundary <= 0) return 1;
  return clamp01(p / boundary);
}

/**
 * Remaps global normalized progress [0, 1] into legacy 3D choreography domain [0, 1]
 * (Chapters 01-03). Clamps strictly to 1.0 throughout Chapters 04 and 05 to freeze
 * legacy 3D motion cleanly at its approved subsurface endpoint.
 */
export function getLegacyProgress(
  globalProgress: number,
  profile: ExperienceProfile = "desktop"
): number {
  const prevProgress = getPreviousTimelineProgress(globalProgress, profile);
  if (prevProgress <= 0) return 0;
  if (prevProgress >= TIMELINE_BOUNDARIES.legacyEnd) return 1;
  return clamp01(prevProgress / TIMELINE_BOUNDARIES.legacyEnd);
}

/**
 * Computes local normalized progress [0, 1] for Chapter 04 (Engineering).
 * Remains 0 before Engineering starts, smoothly interpolates 0 -> 1 across Chapter 04,
 * and stays clamped at 1.0 during Chapter 05 (never resets abruptly).
 */
export function getEngineeringProgress(
  globalProgress: number,
  profile: ExperienceProfile = "desktop"
): number {
  const prevProgress = getPreviousTimelineProgress(globalProgress, profile);
  if (prevProgress <= TIMELINE_BOUNDARIES.engineeringStart) return 0;
  if (prevProgress >= TIMELINE_BOUNDARIES.engineeringEnd) return 1;
  return clamp01(
    (prevProgress - TIMELINE_BOUNDARIES.engineeringStart) /
      (TIMELINE_BOUNDARIES.engineeringEnd - TIMELINE_BOUNDARIES.engineeringStart)
  );
}

/**
 * Computes local normalized progress [0, 1] for Chapter 05 (Servicios).
 * Returns 0 prior to the Services boundary, smoothly interpolates 0 -> 1 to the end.
 */
export function getServicesProgress(
  globalProgress: number,
  profile: ExperienceProfile = "desktop"
): number {
  const p = clamp01(globalProgress);
  const start = getPreviousTimelineEnd(profile);
  const end = TIMELINE_BOUNDARIES.servicesEnd;
  if (p <= start) return 0;
  if (p >= end || end <= start) return 1;
  return clamp01((p - start) / (end - start));
}

/**
 * Returns the currently active narrative chapter based on global progress.
 * Used for deterministic accessibility state management (aria-hidden and inert).
 */
export function getActiveChapter(
  globalProgress: number,
  profile: ExperienceProfile = "desktop"
): ChapterId {
  const pServices = getServicesProgress(globalProgress, profile);
  if (pServices >= SERVICES_TRANSITION_RANGES.servicesActiveThreshold) {
    return "services";
  }

  const pPrev = getPreviousTimelineProgress(globalProgress, profile);
  if (pPrev >= ACCESSIBILITY_PREVIOUS_THRESHOLDS.engineering.min) {
    return "engineering";
  }
  if (pPrev >= ACCESSIBILITY_PREVIOUS_THRESHOLDS.subsurface.min) {
    return "subsurface";
  }
  if (pPrev >= ACCESSIBILITY_PREVIOUS_THRESHOLDS.intro.min) {
    return "intro";
  }
  return "hero";
}

export interface ChapterVisibility {
  readonly heroOpacity: number;
  readonly introOpacity: number;
  readonly conclusionOpacity: number;
  readonly subsurfaceOpacity: number;
  readonly engineeringOpacity: number;
  readonly servicesOpacity: number;
}

/**
 * Computes visual opacity for all five narrative chapters based on global progress.
 */
export function getChapterVisibility(
  globalProgress: number,
  profile: ExperienceProfile = "desktop"
): ChapterVisibility {
  const pPrev = getPreviousTimelineProgress(globalProgress, profile);
  const pLegacy = getLegacyProgress(globalProgress, profile);
  const pServices = getServicesProgress(globalProgress, profile);

  const heroOpacity =
    1 -
    interval(
      pLegacy,
      LEGACY_NARRATIVE_RANGES.heroFade.start,
      LEGACY_NARRATIVE_RANGES.heroFade.end
    );

  const introBase =
    interval(
      pLegacy,
      LEGACY_NARRATIVE_RANGES.introReveal.start,
      LEGACY_NARRATIVE_RANGES.introReveal.end
    ) *
    (1 -
      interval(
        pLegacy,
        LEGACY_NARRATIVE_RANGES.introExit.start,
        LEGACY_NARRATIVE_RANGES.introExit.end
      ));

  const conclusionOpacity =
    interval(
      pLegacy,
      LEGACY_NARRATIVE_RANGES.introConclusion.start,
      LEGACY_NARRATIVE_RANGES.introConclusion.end
    ) * introBase;

  const subsurfaceIn = interval(
    pLegacy,
    LEGACY_NARRATIVE_RANGES.subsurfaceReveal.start,
    LEGACY_NARRATIVE_RANGES.subsurfaceReveal.end
  );
  const subsurfaceOut = interval(
    pPrev,
    PREVIOUS_TIMELINE_TRANSITION_RANGES.subsurfaceExit.start,
    PREVIOUS_TIMELINE_TRANSITION_RANGES.subsurfaceExit.end
  );
  const subsurfaceOpacity = subsurfaceIn * (1 - subsurfaceOut);

  const engineeringIn = interval(
    pPrev,
    PREVIOUS_TIMELINE_TRANSITION_RANGES.engineeringEnter.start,
    PREVIOUS_TIMELINE_TRANSITION_RANGES.engineeringEnter.end
  );
  const engineeringOut = interval(
    pServices,
    SERVICES_TRANSITION_RANGES.engineeringExit.start,
    SERVICES_TRANSITION_RANGES.engineeringExit.end
  );
  const engineeringOpacity = engineeringIn * (1 - engineeringOut);

  const servicesOpacity = interval(
    pServices,
    SERVICES_TRANSITION_RANGES.servicesEnter.start,
    SERVICES_TRANSITION_RANGES.servicesEnter.end
  );

  return {
    heroOpacity,
    introOpacity: introBase,
    conclusionOpacity,
    subsurfaceOpacity,
    engineeringOpacity,
    servicesOpacity,
  };
}
