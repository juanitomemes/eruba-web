"use client";

import type { ReactNode, RefObject } from "react";
import type { LayoutProfileConfig } from "@/lib/experienceLayout";

interface ImmersiveViewportProps {
  layoutConfig: LayoutProfileConfig;
  headerSlot?: ReactNode;
  sceneSlot: ReactNode;
  sceneOverlaySlot?: ReactNode;
  editorialSlot: ReactNode;
  sceneRegionRef?: RefObject<HTMLDivElement | null>;
  editorialRegionRef?: RefObject<HTMLDivElement | null>;
}

/**
 * Shared immersive sticky viewport shell coordinating 3D scene and editorial regions
 * across desktop_wide, desktop_constrained, compact_portrait, and compact_landscape.
 *
 * Persistence Guarantee:
 * - Renders ONE fixed JSX tree structure across all immersive layout profiles so
 *   `<DrillingScene>` / `<Canvas>` never unmounts or recreates its WebGL context
 *   during viewport resizes or mobile orientation changes.
 */
export default function ImmersiveViewport({
  layoutConfig,
  headerSlot,
  sceneSlot,
  sceneOverlaySlot,
  editorialSlot,
  sceneRegionRef,
  editorialRegionRef,
}: ImmersiveViewportProps) {
  const { isDesktopLayout, isCompactPortrait, isCompactLandscape } =
    layoutConfig;

  // Use exclusively `sticky` (never combined with `relative`) so computed position is deterministically sticky
  const shellClassName = isDesktopLayout
    ? "sticky top-0 h-screen h-[100dvh] w-full overflow-hidden bg-neutral-950"
    : isCompactPortrait
      ? "sticky top-0 flex h-screen h-[100dvh] w-full flex-col overflow-hidden bg-neutral-950 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      : "sticky top-0 grid h-screen h-[100dvh] w-full grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] overflow-hidden bg-neutral-950 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]";

  const sceneRegionClassName = isDesktopLayout
    ? "absolute inset-0 overflow-hidden"
    : isCompactPortrait
      ? "relative w-full shrink-0 overflow-hidden bg-neutral-950"
      : "order-2 relative h-full w-full overflow-hidden bg-neutral-950";

  const editorialRegionClassName = isDesktopLayout
    ? "pointer-events-none absolute inset-0 z-10"
    : isCompactPortrait
      ? "relative z-10 min-h-0 w-full flex-1 bg-neutral-950"
      : "order-1 relative z-10 min-h-0 h-full w-full bg-neutral-950";

  const sceneRegionStyle = isCompactPortrait
    ? { height: layoutConfig.portraitSceneHeightCss }
    : undefined;

  return (
    <div className={shellClassName}>
      {/* Optional header slot (global navigation is owned by SiteHeader in RootLayout) */}
      {headerSlot}

      {/* Persistent 3D visual region: single Canvas + scene-aligned decorative overlays */}
      <div
        ref={sceneRegionRef}
        style={sceneRegionStyle}
        className={sceneRegionClassName}
      >
        {sceneSlot}

        {/* Layout-coordinated contrast gradient */}
        {isDesktopLayout && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black via-black/55 via-50% to-transparent to-100%"
          />
        )}
        {isCompactPortrait && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-transparent"
          />
        )}
        {isCompactLandscape && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-neutral-950 via-neutral-950/50 to-transparent"
          />
        )}

        {/* Decorative scene overlays share exact local coordinate origin with Canvas */}
        {sceneOverlaySlot}
      </div>

      {/* Dedicated editorial region separated from scene on compact profiles */}
      <div ref={editorialRegionRef} className={editorialRegionClassName}>
        {editorialSlot}
      </div>
    </div>
  );
}
