"use client";

import { useSyncExternalStore, useState, useCallback, useMemo } from "react";
import {
  type ExperienceProfile,
  EXPERIENCE_PROFILES,
  checkWebGLSupport,
  isWebGLSupportProbed,
} from "@/lib/experienceProfiles";
import {
  type LayoutProfile,
  type FallbackReason,
  LAYOUT_PROFILE_CONFIGS,
  resolveLayoutProfile,
  getPortraitSceneHeightCss,
} from "@/lib/experienceLayout";

function readViewportDimensions(): { width: number; height: number } {
  if (typeof window === "undefined") {
    return { width: 1280, height: 720 };
  }
  const vv = window.visualViewport;
  const width = Math.round(vv?.width ?? window.innerWidth);
  const height = Math.round(vv?.height ?? window.innerHeight);
  return { width, height };
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const reducedMotionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  // Prioritize accessibility: only probe WebGL2 if user does NOT prefer reduced motion
  if (!reducedMotionQuery.matches) {
    checkWebGLSupport();
  }

  const handlePreferenceChange = () => {
    if (!reducedMotionQuery.matches) {
      checkWebGLSupport();
    }
    callback();
  };

  window.addEventListener("resize", callback, { passive: true });
  window.addEventListener("orientationchange", callback, { passive: true });
  window.visualViewport?.addEventListener("resize", callback, {
    passive: true,
  });
  reducedMotionQuery.addEventListener("change", handlePreferenceChange);

  return () => {
    window.removeEventListener("resize", callback);
    window.removeEventListener("orientationchange", callback);
    window.visualViewport?.removeEventListener("resize", callback);
    reducedMotionQuery.removeEventListener("change", handlePreferenceChange);
  };
}

/**
 * Pure serialized snapshot string so useSyncExternalStore preserves referential
 * stability across identical frames without allocating probe canvases.
 * Format: "<capabilityProfile>|<layoutProfile>|<portraitSceneHeightCss>|<autoFallbackReason>|<width>|<height>"
 */
function getSnapshotKey(): string {
  if (typeof window === "undefined") {
    return "desktop|desktop_wide|100dvh|none|1280|720";
  }

  // 1. Accessibility priority: check reduced motion first without GPU probing
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "static|document|0px|reduced_motion|0|0";
  }

  // 2. Pure cached read: never allocate probe context inside getSnapshot
  if (isWebGLSupportProbed() && !checkWebGLSupport()) {
    return "static|document|0px|webgl_unsupported|0|0";
  }

  const { width, height } = readViewportDimensions();
  const capabilityProfile: ExperienceProfile =
    width < 1024 ? "compact" : "desktop";
  const layoutProfile = resolveLayoutProfile(width, height, capabilityProfile);

  if (layoutProfile === "document") {
    return `static|document|0px|viewport_constraints|${width}|${height}`;
  }

  const sceneHeightCss =
    layoutProfile === "compact_portrait"
      ? getPortraitSceneHeightCss(height)
      : "100dvh";

  return `${capabilityProfile}|${layoutProfile}|${sceneHeightCss}|none|${width}|${height}`;
}

function getServerSnapshotKey(): string {
  return "desktop|desktop_wide|100dvh|none|1280|720";
}

interface OverflowSnapshot {
  readonly width: number;
  readonly height: number;
}

/**
 * Minimum viewport growth required (in CSS px) before retrying immersive mode
 * after a content overflow fallback, preventing oscillation from mobile browser chrome.
 */
const OVERFLOW_RETRY_MARGIN_PX = 72;

export function useExperienceMode() {
  const [manualFallback, setManualFallback] = useState(false);
  const [webglErrorFallback, setWebglErrorFallback] = useState(false);
  const [overflowAtDims, setOverflowAtDims] =
    useState<OverflowSnapshot | null>(null);

  const snapshotKey = useSyncExternalStore(
    subscribe,
    getSnapshotKey,
    getServerSnapshotKey
  );

  const parsed = useMemo(() => {
    const [cap, layout, sceneHeightCss, autoReason, wStr, hStr] =
      snapshotKey.split("|");
    return {
      detectedProfile: cap as ExperienceProfile,
      detectedLayout: layout as LayoutProfile,
      portraitSceneHeightCss: sceneHeightCss,
      autoReason: autoReason as FallbackReason,
      width: Number(wStr) || 0,
      height: Number(hStr) || 0,
    };
  }, [snapshotKey]);

  // Require meaningful viewport space improvement before exiting overflow fallback
  const hasMeaningfulGrowth =
    overflowAtDims !== null &&
    (parsed.width >= overflowAtDims.width + OVERFLOW_RETRY_MARGIN_PX ||
      parsed.height >= overflowAtDims.height + OVERFLOW_RETRY_MARGIN_PX);

  const isOverflowActive = overflowAtDims !== null && !hasMeaningfulGrowth;

  let fallbackReason: FallbackReason = parsed.autoReason;
  if (manualFallback) {
    fallbackReason = "manual";
  } else if (webglErrorFallback) {
    fallbackReason = "webgl_error";
  } else if (isOverflowActive) {
    fallbackReason = "content_overflow";
  }

  const isStatic = fallbackReason !== "none";
  const profile: ExperienceProfile = isStatic
    ? "static"
    : parsed.detectedProfile;
  const layoutProfile: LayoutProfile = isStatic
    ? "document"
    : parsed.detectedLayout;

  const layoutConfig = useMemo(() => {
    const base = LAYOUT_PROFILE_CONFIGS[layoutProfile];
    if (layoutProfile === "compact_portrait") {
      return {
        ...base,
        portraitSceneHeightCss: parsed.portraitSceneHeightCss,
      };
    }
    return base;
  }, [layoutProfile, parsed.portraitSceneHeightCss]);

  const triggerFallback = useCallback(() => {
    setManualFallback(true);
  }, []);

  const triggerWebGLFallback = useCallback(() => {
    setWebglErrorFallback(true);
  }, []);

  const triggerOverflowFallback = useCallback(() => {
    setOverflowAtDims({
      width: parsed.width,
      height: parsed.height,
    });
  }, [parsed.width, parsed.height]);

  return {
    profile,
    layoutProfile,
    layoutConfig,
    config: EXPERIENCE_PROFILES[profile],
    isDesktop: profile === "desktop",
    isCompact: profile === "compact",
    isStatic,
    manualFallback,
    fallbackReason,
    triggerFallback,
    triggerWebGLFallback,
    triggerOverflowFallback,
  };
}
