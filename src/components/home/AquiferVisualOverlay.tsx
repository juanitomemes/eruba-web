"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { getAquiferMotion } from "@/lib/aquiferMotion";

export interface AquiferVisualOverlayHandle {
  update: (aquiferProgress: number, chapterOpacity?: number) => void;
}

interface AquiferVisualOverlayProps {
  enabled?: boolean;
}

/**
 * Restrained conceptual reference indicator for Chapter 06 (El acuífero).
 * Mounted inside ImmersiveViewport's sceneRegion on desktop profiles only.
 */
const AquiferVisualOverlay = forwardRef<
  AquiferVisualOverlayHandle,
  AquiferVisualOverlayProps
>(function AquiferVisualOverlay({ enabled = true }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastOpacityRef = useRef(-1);

  useImperativeHandle(
    ref,
    () => ({
      update(aquiferProgress: number, chapterOpacity = 1) {
        if (!enabled) return;
        const el = containerRef.current;
        if (!el) return;

        const effectiveOpacity =
          chapterOpacity > 0.005
            ? getAquiferMotion(aquiferProgress).waterReveal * chapterOpacity
            : 0;

        if (Math.abs(effectiveOpacity - lastOpacityRef.current) <= 0.002) {
          return;
        }
        lastOpacityRef.current = effectiveOpacity;

        if (effectiveOpacity > 0.005) {
          el.style.opacity = effectiveOpacity.toFixed(3);
          el.style.visibility = "visible";
          el.style.transform = `translate3d(0, ${((1 - effectiveOpacity) * 8).toFixed(1)}px, 0)`;
        } else {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          el.style.transform = "translate3d(0, 8px, 0)";
        }
      },
    }),
    [enabled]
  );

  if (!enabled) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        opacity: 0,
        visibility: "hidden",
        transform: "translate3d(0, 8px, 0)",
      }}
      className="pointer-events-none absolute right-10 bottom-14 flex items-center gap-3"
    >
      <span className="flex h-3 w-3 items-center justify-center rounded-full border border-[#8ec8db]/85 bg-[#8ec8db]/20">
        <span className="h-1.5 w-1.5 rounded-full bg-[#8ec8db]" />
      </span>
      <span className="h-[1.5px] w-16 bg-[#8ec8db]/80" />
      <span className="rounded border border-[#8ec8db]/50 bg-neutral-950/90 px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-neutral-100 shadow-lg backdrop-blur-md">
        Zona acuífera
      </span>
    </div>
    );
  }
);

export default AquiferVisualOverlay;
