"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import type { ServiceId } from "@/lib/drillingContent";
import { SERVICE_IDS } from "@/lib/servicesTimeline";
import { getServicesMotion } from "@/lib/servicesMotion";

export interface ServicesVisualOverlayHandle {
  update: (servicesProgress: number, chapterOpacity?: number) => void;
}

interface ServicesVisualOverlayProps {
  enabled?: boolean;
  isDesktopLayout?: boolean;
}

/**
 * Restrained industrial-technical decorative SVG overlay for Chapter 05 (Servicios).
 *
 * Mounted inside ImmersiveViewport's sceneRegion so it never enters the editorial region:
 * - Desktop: positioned in the right-hand scene zone (`left-[50%] right-8`).
 * - Compact Portrait: centered cleanly inside the dedicated upper scene region.
 * - Compact Landscape / Disabled: unmounted (`enabled = false`) to keep tight height clean.
 */
const ServicesVisualOverlay = forwardRef<
  ServicesVisualOverlayHandle,
  ServicesVisualOverlayProps
>(function ServicesVisualOverlay(
  { enabled = true, isDesktopLayout = true },
  ref
) {
    const groupRefs = useRef<Record<ServiceId, SVGGElement | null>>({
      drilling: null,
      maintenance: null,
      consulting: null,
      drilling_training: null,
      safety_training: null,
    });

    const lastOpacitiesRef = useRef<Record<ServiceId, number>>({
      drilling: -1,
      maintenance: -1,
      consulting: -1,
      drilling_training: -1,
      safety_training: -1,
    });

    const isHiddenRef = useRef(true);

    useImperativeHandle(
      ref,
      () => ({
        update(servicesProgress: number, chapterOpacity = 1) {
          if (!enabled) return;
          const isChapterVisible = chapterOpacity > 0.005;

          if (!isChapterVisible) {
            if (isHiddenRef.current) return;
            isHiddenRef.current = true;

            for (const id of SERVICE_IDS) {
              lastOpacitiesRef.current[id] = 0;
              const g = groupRefs.current[id];
              if (g) {
                g.style.opacity = "0";
                g.style.visibility = "hidden";
              }
            }
            return;
          }

          isHiddenRef.current = false;
          const { serviceOverlayOpacities } =
            getServicesMotion(servicesProgress);

          for (const id of SERVICE_IDS) {
            const opacity = serviceOverlayOpacities[id] * chapterOpacity;
            const prevOpacity = lastOpacitiesRef.current[id];

            if (Math.abs(opacity - prevOpacity) > 0.002) {
              lastOpacitiesRef.current[id] = opacity;
              const g = groupRefs.current[id];
              if (g) {
                if (opacity > 0.005) {
                  g.style.opacity = opacity.toFixed(3);
                  g.style.visibility = "visible";
                } else {
                  g.style.opacity = "0";
                  g.style.visibility = "hidden";
                }
              }
            }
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
        aria-hidden="true"
        className={
          isDesktopLayout
            ? "pointer-events-none absolute inset-y-0 left-[50%] right-8 flex items-center justify-center overflow-hidden opacity-90"
            : "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden pt-12 pb-2 opacity-65"
        }
      >
        <svg
          viewBox="0 0 420 420"
          fill="none"
          aria-hidden="true"
          className={
            isDesktopLayout
              ? "h-full max-h-[440px] w-auto max-w-[440px]"
              : "h-full max-h-[210px] w-auto max-w-[210px]"
          }
        >
          {/* 01. Perforación: Subtle axial rotation reference ring & vertical axis */}
          <g
            ref={(el) => {
              groupRefs.current.drilling = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {/* Central vertical axis reference */}
            <line
              x1="210"
              y1="44"
              x2="210"
              y2="376"
              stroke="rgba(255, 255, 255, 0.22)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            {/* Outer subtle reference circle */}
            <circle
              cx="210"
              cy="210"
              r="128"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="1"
            />
            {/* Two restrained directional rotation reference arcs */}
            <path
              d="M 118 148 A 112 112 0 0 1 286 128"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <polyline
              points="277,122 288,128 281,138"
              stroke="#dc2626"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 302 272 A 112 112 0 0 1 134 292"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <polyline
              points="143,298 132,292 139,282"
              stroke="#dc2626"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Corporate red axial index ticks */}
            <line
              x1="198"
              y1="82"
              x2="222"
              y2="82"
              stroke="#dc2626"
              strokeWidth="1.5"
            />
            <circle cx="210" cy="82" r="2.5" fill="#dc2626" />
          </g>

          {/* 02. Mantenimiento: Conceptual inspection frame & evaluation ticks */}
          <g
            ref={(el) => {
              groupRefs.current.maintenance = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {/* Vertical wellbore inspection framing columns */}
            <line
              x1="138"
              y1="72"
              x2="138"
              y2="348"
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth="1"
            />
            <line
              x1="282"
              y1="72"
              x2="282"
              y2="348"
              stroke="rgba(255, 255, 255, 0.25)"
              strokeWidth="1"
            />
            {/* Corner inspection framing brackets */}
            <path
              d="M 118 92 L 118 72 L 138 72 M 282 72 L 302 72 L 302 92 M 118 328 L 118 348 L 138 348 M 282 348 L 302 348 L 302 328"
              stroke="rgba(255, 255, 255, 0.5)"
              strokeWidth="1.25"
            />
            {/* Discrete horizontal inspection level hairlines */}
            <line
              x1="126"
              y1="145"
              x2="294"
              y2="145"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="1"
              strokeDasharray="2 5"
            />
            <line
              x1="126"
              y1="210"
              x2="294"
              y2="210"
              stroke="#dc2626"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <line
              x1="126"
              y1="275"
              x2="294"
              y2="275"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="1"
              strokeDasharray="2 5"
            />
            {/* Central inspection reticle */}
            <circle
              cx="210"
              cy="210"
              r="22"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="1.1"
            />
            <circle cx="210" cy="210" r="3" fill="#dc2626" />
          </g>

          {/* 03. Consultoría e ingeniería: Technical plate orthogonal axes & geometric guides */}
          <g
            ref={(el) => {
              groupRefs.current.consulting = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {/* Orthogonal drafting axes */}
            <line
              x1="56"
              y1="210"
              x2="364"
              y2="210"
              stroke="rgba(255, 255, 255, 0.24)"
              strokeWidth="1"
            />
            <line
              x1="210"
              y1="56"
              x2="210"
              y2="364"
              stroke="rgba(255, 255, 255, 0.24)"
              strokeWidth="1"
            />
            {/* Outer drafting plate border ticks */}
            <rect
              x="76"
              y="76"
              width="268"
              height="268"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="1"
              strokeDasharray="6 6"
            />
            {/* Diagonal projection guide */}
            <line
              x1="96"
              y1="324"
              x2="324"
              y2="96"
              stroke="rgba(255, 255, 255, 0.22)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            {/* Datum origin & axis end brackets */}
            <circle
              cx="210"
              cy="210"
              r="6"
              stroke="#dc2626"
              strokeWidth="1.4"
            />
            <circle cx="210" cy="210" r="2" fill="#ffffff" />
            <line
              x1="204"
              y1="126"
              x2="216"
              y2="126"
              stroke="rgba(255, 255, 255, 0.5)"
              strokeWidth="1.2"
            />
            <line
              x1="204"
              y1="294"
              x2="216"
              y2="294"
              stroke="rgba(255, 255, 255, 0.5)"
              strokeWidth="1.2"
            />
            <line
              x1="126"
              y1="204"
              x2="126"
              y2="216"
              stroke="rgba(255, 255, 255, 0.5)"
              strokeWidth="1.2"
            />
            <line
              x1="294"
              y1="204"
              x2="294"
              y2="216"
              stroke="rgba(255, 255, 255, 0.5)"
              strokeWidth="1.2"
            />
          </g>

          {/* 04. Entrenamientos en perforación: Clean didactic reference callout guides (no unvalidated part labels) */}
          <g
            ref={(el) => {
              groupRefs.current.drilling_training = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {/* Three stepped illustrative leader lines with clean node markers */}
            <polyline
              points="188,128 134,128 108,104"
              stroke="rgba(255, 255, 255, 0.42)"
              strokeWidth="1.15"
            />
            <circle cx="188" cy="128" r="3" fill="#dc2626" />
            <circle
              cx="188"
              cy="128"
              r="7"
              stroke="#dc2626"
              strokeOpacity="0.6"
              strokeWidth="1"
            />
            <line
              x1="78"
              y1="104"
              x2="108"
              y2="104"
              stroke="#dc2626"
              strokeWidth="1.5"
            />

            <polyline
              points="236,208 294,208 320,184"
              stroke="rgba(255, 255, 255, 0.42)"
              strokeWidth="1.15"
            />
            <circle cx="236" cy="208" r="3" fill="#dc2626" />
            <circle
              cx="236"
              cy="208"
              r="7"
              stroke="#dc2626"
              strokeOpacity="0.6"
              strokeWidth="1"
            />
            <line
              x1="320"
              y1="184"
              x2="348"
              y2="184"
              stroke="#dc2626"
              strokeWidth="1.5"
            />

            <polyline
              points="214,296 274,296 300,320"
              stroke="rgba(255, 255, 255, 0.42)"
              strokeWidth="1.15"
            />
            <circle cx="214" cy="296" r="3" fill="#dc2626" />
            <circle
              cx="214"
              cy="296"
              r="7"
              stroke="#dc2626"
              strokeOpacity="0.6"
              strokeWidth="1"
            />
            <line
              x1="300"
              y1="320"
              x2="332"
              y2="320"
              stroke="#dc2626"
              strokeWidth="1.5"
            />

            {/* Subtle vertical alignment spine */}
            <line
              x1="210"
              y1="96"
              x2="210"
              y2="332"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="1"
              strokeDasharray="2 6"
            />
          </g>

          {/* 05. Entrenamientos en seguridad: Sober protective perimeter shield & safety frame */}
          <g
            ref={(el) => {
              groupRefs.current.safety_training = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            {/* Outer protective perimeter ring */}
            <circle
              cx="210"
              cy="210"
              r="134"
              stroke="rgba(255, 255, 255, 0.18)"
              strokeWidth="1"
              strokeDasharray="8 6"
            />
            {/* Restrained geometric shield outline */}
            <path
              d="M 210 92 L 296 126 L 296 218 C 296 274 256 312 210 334 C 164 312 124 274 124 218 L 124 126 Z"
              stroke="rgba(255, 255, 255, 0.45)"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            {/* Inner shield accent frame */}
            <path
              d="M 210 112 L 278 139 L 278 214 C 278 260 246 292 210 311 C 174 292 142 260 142 214 L 142 139 Z"
              stroke="#dc2626"
              strokeOpacity="0.7"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            {/* Conceptual safety cross reference */}
            <line
              x1="210"
              y1="176"
              x2="210"
              y2="244"
              stroke="rgba(255, 255, 255, 0.5)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <line
              x1="176"
              y1="210"
              x2="244"
              y2="210"
              stroke="rgba(255, 255, 255, 0.5)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="210" cy="210" r="3.5" fill="#dc2626" />
          </g>
        </svg>
      </div>
    );
  }
);

export default ServicesVisualOverlay;
