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
        <span className="h-2 w-2 rounded-full border border-[#83b7c7] bg-[#83b7c7]/40" />
        <span className="h-px w-14 bg-[#83b7c7]/55" />
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-neutral-300">
          Zona acuífera
        </span>
      </div>
    );
  }
);

export default AquiferVisualOverlay;
