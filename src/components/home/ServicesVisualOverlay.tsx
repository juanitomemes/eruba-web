"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import type { ServiceId } from "@/lib/drillingContent";
import type { ProjectedPoint2D } from "@/lib/engineeringAnnotations";
import { SERVICE_IDS } from "@/lib/servicesTimeline";
import { getServicesMotion } from "@/lib/servicesMotion";

export interface ServicesVisualOverlayHandle {
  update: (
    servicesProgress: number,
    chapterOpacity?: number,
    subjectCoord?: ProjectedPoint2D
  ) => void;
}

interface ServicesVisualOverlayProps {
  enabled?: boolean;
  isDesktopLayout?: boolean;
}

/**
 * Restrained industrial-technical decorative SVG overlay for Chapter 05 (Servicios).
 *
 * Calibrated Alignment & Contrast (Sprint R.2):
 * - Reuses the projected 3D borehole/bit center from SceneAnnotationBridge so every
 *   service graphic (rotation reference, inspection frame, drafting axes, didactic guides,
 *   and protective safety shield) aligns directly with the visible 3D model on desktop,
 *   clamped safely inside the right-hand scene zone away from editorial text.
 * - Moderately elevated stroke contrast in sober white/neutral-gray + corporate red
 *   for clear readability against dark terrain and steel without neon or fake metrics.
 * - Strictly decorative (`aria-hidden="true"`, `pointer-events-none`).
 */
const ServicesVisualOverlay = forwardRef<
  ServicesVisualOverlayHandle,
  ServicesVisualOverlayProps
>(function ServicesVisualOverlay(
  { enabled = true, isDesktopLayout = true },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgWrapRef = useRef<HTMLDivElement>(null);
  const regionSizeRef = useRef({ width: 1280, height: 720 });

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

  const lastCenterRef = useRef({ x: -1, y: -1 });
  const isHiddenRef = useRef(true);

  useEffect(() => {
    if (!enabled) return;
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      regionSizeRef.current.width = el.clientWidth || 1280;
      regionSizeRef.current.height = el.clientHeight || 720;
    };

    measure();
    if (typeof ResizeObserver !== "undefined") {
      const obs = new ResizeObserver(measure);
      obs.observe(el);
      return () => obs.disconnect();
    }
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [enabled]);

  useImperativeHandle(
    ref,
    () => ({
      update(
        servicesProgress: number,
        chapterOpacity = 1,
        subjectCoord?: ProjectedPoint2D
      ) {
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

        // Align SVG container with actual projected 3D subject center on desktop (clamped safely to right stage)
        const wrap = svgWrapRef.current;
        if (wrap && isDesktopLayout) {
          const { width, height } = regionSizeRef.current;
          const fallbackX = width * 0.72;
          const fallbackY = height * 0.5;
          const rawX =
            subjectCoord && subjectCoord.visible ? subjectCoord.x : fallbackX;
          const rawY =
            subjectCoord && subjectCoord.visible ? subjectCoord.y : fallbackY;

          const safeX = Math.round(
            Math.min(width - 190, Math.max(width * 0.54, rawX))
          );
          const safeY = Math.round(
            Math.min(height - 170, Math.max(170, rawY))
          );

          if (
            Math.abs(safeX - lastCenterRef.current.x) > 1 ||
            Math.abs(safeY - lastCenterRef.current.y) > 1
          ) {
            lastCenterRef.current.x = safeX;
            lastCenterRef.current.y = safeY;
            wrap.style.transform = `translate3d(${safeX}px, ${safeY}px, 0) translate(-50%, -50%)`;
          }
        }

        const { serviceOverlayOpacities } = getServicesMotion(servicesProgress);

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
    [enabled, isDesktopLayout]
  );

  if (!enabled) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={
        isDesktopLayout
          ? "pointer-events-none absolute inset-0 overflow-hidden"
          : "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden pt-12 pb-2 opacity-80"
      }
    >
      <div
        ref={svgWrapRef}
        style={
          isDesktopLayout
            ? {
                position: "absolute",
                top: 0,
                left: 0,
                transform: "translate3d(72vw, 50vh, 0) translate(-50%, -50%)",
              }
            : undefined
        }
        className={
          isDesktopLayout
            ? "h-[410px] w-[410px] xl:h-[460px] xl:w-[460px]"
            : "h-full max-h-[220px] w-auto max-w-[220px]"
        }
      >
        <svg
          viewBox="0 0 420 420"
          fill="none"
          aria-hidden="true"
          className="h-full w-full"
        >
          {/* 01. Perforación: Axial rotation reference ring & vertical axis */}
          <g
            ref={(el) => {
              groupRefs.current.drilling = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <line
              x1="210"
              y1="44"
              x2="210"
              y2="376"
              stroke="rgba(255, 255, 255, 0.36)"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            />
            <circle
              cx="210"
              cy="210"
              r="128"
              stroke="rgba(255, 255, 255, 0.30)"
              strokeWidth="1.2"
            />
            <path
              d="M 118 148 A 112 112 0 0 1 286 128"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <polyline
              points="277,122 288,128 281,138"
              stroke="#ef4444"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 302 272 A 112 112 0 0 1 134 292"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <polyline
              points="143,298 132,292 139,282"
              stroke="#ef4444"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="196"
              y1="82"
              x2="224"
              y2="82"
              stroke="#ef4444"
              strokeWidth="1.8"
            />
            <circle cx="210" cy="82" r="3" fill="#ef4444" />
          </g>

          {/* 02. Mantenimiento: Conceptual inspection frame & evaluation ticks */}
          <g
            ref={(el) => {
              groupRefs.current.maintenance = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <line
              x1="138"
              y1="72"
              x2="138"
              y2="348"
              stroke="rgba(255, 255, 255, 0.42)"
              strokeWidth="1.2"
            />
            <line
              x1="282"
              y1="72"
              x2="282"
              y2="348"
              stroke="rgba(255, 255, 255, 0.42)"
              strokeWidth="1.2"
            />
            <path
              d="M 118 92 L 118 72 L 138 72 M 282 72 L 302 72 L 302 92 M 118 328 L 118 348 L 138 348 M 282 348 L 302 348 L 302 328"
              stroke="rgba(255, 255, 255, 0.76)"
              strokeWidth="1.6"
            />
            <line
              x1="126"
              y1="145"
              x2="294"
              y2="145"
              stroke="rgba(255, 255, 255, 0.34)"
              strokeWidth="1.15"
              strokeDasharray="2 5"
            />
            <line
              x1="126"
              y1="210"
              x2="294"
              y2="210"
              stroke="#ef4444"
              strokeOpacity="0.85"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <line
              x1="126"
              y1="275"
              x2="294"
              y2="275"
              stroke="rgba(255, 255, 255, 0.34)"
              strokeWidth="1.15"
              strokeDasharray="2 5"
            />
            <circle
              cx="210"
              cy="210"
              r="22"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="1.4"
            />
            <circle cx="210" cy="210" r="3.5" fill="#ef4444" />
          </g>

          {/* 03. Consultoría e ingeniería: Technical plate orthogonal axes & geometric guides */}
          <g
            ref={(el) => {
              groupRefs.current.consulting = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <line
              x1="56"
              y1="210"
              x2="364"
              y2="210"
              stroke="rgba(255, 255, 255, 0.42)"
              strokeWidth="1.2"
            />
            <line
              x1="210"
              y1="56"
              x2="210"
              y2="364"
              stroke="rgba(255, 255, 255, 0.42)"
              strokeWidth="1.2"
            />
            <rect
              x="76"
              y="76"
              width="268"
              height="268"
              stroke="rgba(255, 255, 255, 0.32)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />
            <line
              x1="96"
              y1="324"
              x2="324"
              y2="96"
              stroke="rgba(255, 255, 255, 0.38)"
              strokeWidth="1.2"
              strokeDasharray="3 5"
            />
            <circle
              cx="210"
              cy="210"
              r="7"
              stroke="#ef4444"
              strokeWidth="1.7"
            />
            <circle cx="210" cy="210" r="2.5" fill="#ffffff" />
            <line
              x1="202"
              y1="126"
              x2="218"
              y2="126"
              stroke="rgba(255, 255, 255, 0.76)"
              strokeWidth="1.5"
            />
            <line
              x1="202"
              y1="294"
              x2="218"
              y2="294"
              stroke="rgba(255, 255, 255, 0.76)"
              strokeWidth="1.5"
            />
            <line
              x1="126"
              y1="202"
              x2="126"
              y2="218"
              stroke="rgba(255, 255, 255, 0.76)"
              strokeWidth="1.5"
            />
            <line
              x1="294"
              y1="202"
              x2="294"
              y2="218"
              stroke="rgba(255, 255, 255, 0.76)"
              strokeWidth="1.5"
            />
          </g>

          {/* 04. Entrenamientos en perforación: Clean didactic reference callout guides */}
          <g
            ref={(el) => {
              groupRefs.current.drilling_training = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <polyline
              points="188,128 134,128 108,104"
              stroke="rgba(255, 255, 255, 0.68)"
              strokeWidth="1.45"
            />
            <circle cx="188" cy="128" r="3.5" fill="#ef4444" />
            <circle
              cx="188"
              cy="128"
              r="8"
              stroke="#ef4444"
              strokeOpacity="0.8"
              strokeWidth="1.2"
            />
            <line
              x1="78"
              y1="104"
              x2="108"
              y2="104"
              stroke="#ef4444"
              strokeWidth="1.8"
            />

            <polyline
              points="236,208 294,208 320,184"
              stroke="rgba(255, 255, 255, 0.68)"
              strokeWidth="1.45"
            />
            <circle cx="236" cy="208" r="3.5" fill="#ef4444" />
            <circle
              cx="236"
              cy="208"
              r="8"
              stroke="#ef4444"
              strokeOpacity="0.8"
              strokeWidth="1.2"
            />
            <line
              x1="320"
              y1="184"
              x2="348"
              y2="184"
              stroke="#ef4444"
              strokeWidth="1.8"
            />

            <polyline
              points="214,296 274,296 300,320"
              stroke="rgba(255, 255, 255, 0.68)"
              strokeWidth="1.45"
            />
            <circle cx="214" cy="296" r="3.5" fill="#ef4444" />
            <circle
              cx="214"
              cy="296"
              r="8"
              stroke="#ef4444"
              strokeOpacity="0.8"
              strokeWidth="1.2"
            />
            <line
              x1="300"
              y1="320"
              x2="332"
              y2="320"
              stroke="#ef4444"
              strokeWidth="1.8"
            />

            <line
              x1="210"
              y1="96"
              x2="210"
              y2="332"
              stroke="rgba(255, 255, 255, 0.30)"
              strokeWidth="1.2"
              strokeDasharray="2 6"
            />
          </g>

          {/* 05. Entrenamientos en seguridad: Sober protective perimeter shield aligned to subject */}
          <g
            ref={(el) => {
              groupRefs.current.safety_training = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <circle
              cx="210"
              cy="210"
              r="134"
              stroke="rgba(255, 255, 255, 0.32)"
              strokeWidth="1.2"
              strokeDasharray="8 6"
            />
            <path
              d="M 210 92 L 296 126 L 296 218 C 296 274 256 312 210 334 C 164 312 124 274 124 218 L 124 126 Z"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path
              d="M 210 112 L 278 139 L 278 214 C 278 260 246 292 210 311 C 174 292 142 260 142 214 L 142 139 Z"
              stroke="#ef4444"
              strokeOpacity="0.9"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <line
              x1="210"
              y1="176"
              x2="210"
              y2="244"
              stroke="rgba(255, 255, 255, 0.78)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <line
              x1="176"
              y1="210"
              x2="244"
              y2="210"
              stroke="rgba(255, 255, 255, 0.78)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <circle cx="210" cy="210" r="4" fill="#ef4444" />
          </g>
        </svg>
      </div>
    </div>
  );
});

export default ServicesVisualOverlay;
