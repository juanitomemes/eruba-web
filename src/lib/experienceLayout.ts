/**
 * Unified responsive layout profiles for Eru-BA Drilling Experience.
 *
 * Separates GPU/capability profiles (`ExperienceProfile`: desktop | compact | static)
 * from editorial/viewport layout geometry (`LayoutProfile`), derived purely from
 * actual available viewport dimensions and capability state (never user-agent sniffing).
 */

import type { ExperienceProfile } from "@/lib/experienceProfiles";

export type LayoutProfile =
  | "desktop_wide"
  | "desktop_constrained"
  | "compact_portrait"
  | "compact_landscape"
  | "document";

export type FallbackReason =
  | "none"
  | "reduced_motion"
  | "webgl_unsupported"
  | "webgl_error"
  | "manual"
  | "viewport_constraints"
  | "content_overflow";

export interface LayoutProfileConfig {
  readonly id: LayoutProfile;
  readonly isDesktopLayout: boolean;
  readonly isCompactPortrait: boolean;
  readonly isCompactLandscape: boolean;
  readonly isDocument: boolean;
  /** Scene height share for compact portrait CSS Grid (e.g. "38dvh"); unused on desktop/landscape */
  readonly portraitSceneHeightCss: string;
  /** Decorative SVG overlays allowed in scene region */
  readonly allowSceneOverlays: boolean;
  /** Desktop floating annotation callouts enabled */
  readonly useDesktopCallouts: boolean;
  /** Camera motion intensity multiplier for Services and Aquifer stages */
  readonly cameraMotionScale: number;
}

export const LAYOUT_THRESHOLDS = {
  desktopMinWidthPx: 1024,
  desktopWideMinWidthPx: 1280,
  desktopMinHeightPx: 450,
  desktopWideMinHeightPx: 600,
  compactPortraitMinHeightPx: 520,
  compactPortraitMinWidthPx: 320,
  compactLandscapeMinWidthPx: 680,
  compactLandscapeMinHeightPx: 360,
} as const;

export const LAYOUT_PROFILE_CONFIGS: Readonly<
  Record<LayoutProfile, LayoutProfileConfig>
> = {
  desktop_wide: {
    id: "desktop_wide",
    isDesktopLayout: true,
    isCompactPortrait: false,
    isCompactLandscape: false,
    isDocument: false,
    portraitSceneHeightCss: "100dvh",
    allowSceneOverlays: true,
    useDesktopCallouts: true,
    cameraMotionScale: 1.0,
  },
  desktop_constrained: {
    id: "desktop_constrained",
    isDesktopLayout: true,
    isCompactPortrait: false,
    isCompactLandscape: false,
    isDocument: false,
    portraitSceneHeightCss: "100dvh",
    allowSceneOverlays: true,
    useDesktopCallouts: true,
    cameraMotionScale: 0.9,
  },
  compact_portrait: {
    id: "compact_portrait",
    isDesktopLayout: false,
    isCompactPortrait: true,
    isCompactLandscape: false,
    isDocument: false,
    portraitSceneHeightCss: "45dvh",
    allowSceneOverlays: true,
    useDesktopCallouts: false,
    cameraMotionScale: 0.68,
  },
  compact_landscape: {
    id: "compact_landscape",
    isDesktopLayout: false,
    isCompactPortrait: false,
    isCompactLandscape: true,
    isDocument: false,
    portraitSceneHeightCss: "100dvh",
    allowSceneOverlays: false,
    useDesktopCallouts: false,
    cameraMotionScale: 0.5,
  },
  document: {
    id: "document",
    isDesktopLayout: false,
    isCompactPortrait: false,
    isCompactLandscape: false,
    isDocument: true,
    portraitSceneHeightCss: "0px",
    allowSceneOverlays: false,
    useDesktopCallouts: false,
    cameraMotionScale: 0,
  },
} as const;

/**
 * Resolves the active responsive layout profile deterministically from viewport
 * dimensions and capability profile. Pure function with zero side effects.
 */
export function resolveLayoutProfile(
  width: number,
  height: number,
  capabilityProfile: ExperienceProfile
): LayoutProfile {
  if (capabilityProfile === "static") {
    return "document";
  }

  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return "desktop_wide";
  }

  const t = LAYOUT_THRESHOLDS;

  // Desktop widths (>= 1024px)
  if (width >= t.desktopMinWidthPx) {
    if (height < t.desktopMinHeightPx) {
      return "document";
    }
    if (width >= t.desktopWideMinWidthPx && height >= t.desktopWideMinHeightPx) {
      return "desktop_wide";
    }
    return "desktop_constrained";
  }

  // Compact widths (< 1024px): distinguish portrait vs landscape
  const isPortrait = height >= width;
  if (isPortrait) {
    if (
      height < t.compactPortraitMinHeightPx ||
      width < t.compactPortraitMinWidthPx
    ) {
      return "document";
    }
    return "compact_portrait";
  }

  // Compact landscape (e.g. 844x390 vs ultra-compact 667x375)
  if (
    width >= t.compactLandscapeMinWidthPx &&
    height >= t.compactLandscapeMinHeightPx
  ) {
    return "compact_landscape";
  }

  // Too constrained for safe split immersive layout -> accessible document mode
  return "document";
}

/**
 * Adaptive portrait scene band height calibrated to give the 3D bit and cutaway
 * stronger visual prominence while preserving comfortable centered editorial space
 * below and eliminating excessive empty black void in brief chapters.
 */
export function getPortraitSceneHeightCss(height: number): string {
  if (!Number.isFinite(height)) return "45dvh";
  if (height >= 960) return "48dvh"; // Tablet portrait (e.g. 768x1024)
  if (height >= 860) return "46dvh"; // Large phones (e.g. 430x932)
  if (height >= 810) return "45dvh"; // Standard phones (e.g. 390x844)
  return "42dvh"; // Compact phones (e.g. 360x800)
}
