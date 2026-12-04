"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type RefObject,
} from "react";
import {
  ENGINEERING_ANNOTATIONS,
  CARD_WIDTH,
  type AnnotationId,
  type ProjectedAnnotationsMap,
  computeDesktopAnnotationLayout,
  getAnnotationOpacity,
} from "@/lib/engineeringAnnotations";

export interface EngineeringOverlayHandle {
  update: (
    engineeringProgress: number,
    projectedCoords: ProjectedAnnotationsMap,
    chapterOpacity?: number
  ) => void;
}

interface EngineeringOverlayProps {
  isCompact?: boolean;
  compactCardRefs?: RefObject<Record<AnnotationId, HTMLDivElement | null>>;
}

/**
 * Technical annotations overlay for Chapter 04 (Ingeniería aplicada).
 *
 * Responsibilities:
 * - Desktop: Renders discrete SVG connector lines and anchor dots connected to
 *   clamped, collision-free, floating callout cards in safe visual zones.
 * - Mobile / Compact: Drives progressive reveal opacity and subtle transform
 *   on the unified cards inside EngineeringChapter via compactCardRefs.
 * - Direct DOM manipulation via imperative handle guarantees 60+ FPS without React state churn.
 */
const EngineeringOverlay = forwardRef<
  EngineeringOverlayHandle,
  EngineeringOverlayProps
>(function EngineeringOverlay({ compactCardRefs }, ref) {
  // Desktop DOM refs for imperative updates
  const desktopCardRefs = useRef<Record<AnnotationId, HTMLDivElement | null>>({
    planning: null,
    analysis: null,
    control: null,
    supervision: null,
  });

  const svgLineRefs = useRef<Record<AnnotationId, SVGPathElement | null>>({
    planning: null,
    analysis: null,
    control: null,
    supervision: null,
  });

  const svgDotRefs = useRef<Record<AnnotationId, SVGCircleElement | null>>({
    planning: null,
    analysis: null,
    control: null,
    supervision: null,
  });

  const svgRingRefs = useRef<Record<AnnotationId, SVGCircleElement | null>>({
    planning: null,
    analysis: null,
    control: null,
    supervision: null,
  });

  const isHiddenRef = useRef(true);

  useImperativeHandle(
    ref,
    () => ({
      update(
        engineeringProgress: number,
        projectedCoords: ProjectedAnnotationsMap,
        chapterOpacity = 1
      ) {
        const isChapterVisible = chapterOpacity > 0.005;

        if (!isChapterVisible) {
          if (isHiddenRef.current) return;
          isHiddenRef.current = true;

          for (const annotation of ENGINEERING_ANNOTATIONS) {
            const id = annotation.id;
            const desktopCard = desktopCardRefs.current[id];
            const lineEl = svgLineRefs.current[id];
            const dotEl = svgDotRefs.current[id];
            const ringEl = svgRingRefs.current[id];
            const compactCard = compactCardRefs?.current?.[id];

            if (desktopCard) {
              desktopCard.style.opacity = "0";
              desktopCard.style.visibility = "hidden";
              desktopCard.style.pointerEvents = "none";
            }
            if (lineEl) lineEl.style.opacity = "0";
            if (dotEl) dotEl.style.opacity = "0";
            if (ringEl) ringEl.style.opacity = "0";
            if (compactCard) {
              compactCard.style.opacity = "0";
              compactCard.style.visibility = "hidden";
            }
          }
          return;
        }

        isHiddenRef.current = false;

        const viewportW =
          typeof window !== "undefined" ? window.innerWidth : 1280;
        const viewportH =
          typeof window !== "undefined" ? window.innerHeight : 720;

        // Compute deterministic, collision-free, clamped coordinates for desktop
        const desktopLayout = computeDesktopAnnotationLayout(
          projectedCoords,
          viewportW,
          viewportH
        );

        for (const annotation of ENGINEERING_ANNOTATIONS) {
          const id = annotation.id;
          const opacity = getAnnotationOpacity(id, engineeringProgress);
          const coords = projectedCoords[id];
          const layout = desktopLayout[id];

          // 1. Update desktop elements (floating cards and SVG connectors)
          const desktopCard = desktopCardRefs.current[id];
          const lineEl = svgLineRefs.current[id];
          const dotEl = svgDotRefs.current[id];
          const ringEl = svgRingRefs.current[id];

          if (desktopCard) {
            if (opacity > 0.005) {
              desktopCard.style.opacity = opacity.toFixed(3);
              desktopCard.style.transform = `translate3d(${layout.cardX}px, ${layout.cardY}px, 0)`;
              desktopCard.style.visibility = "visible";
              desktopCard.style.pointerEvents =
                opacity > 0.5 && chapterOpacity > 0.5 ? "auto" : "none";
            } else {
              desktopCard.style.opacity = "0";
              desktopCard.style.visibility = "hidden";
              desktopCard.style.pointerEvents = "none";
            }
          }

          if (lineEl && dotEl && ringEl) {
            if (
              coords &&
              coords.visible &&
              layout.hasValidConnector &&
              opacity > 0.005
            ) {
              const midX = Math.round((coords.x + layout.attachX) / 2);
              const pathData = `M ${coords.x} ${coords.y} L ${midX} ${coords.y} L ${midX} ${layout.attachY} L ${layout.attachX} ${layout.attachY}`;

              lineEl.setAttribute("d", pathData);
              lineEl.style.opacity = (opacity * 0.75).toFixed(3);

              dotEl.setAttribute("cx", coords.x.toString());
              dotEl.setAttribute("cy", coords.y.toString());
              dotEl.style.opacity = opacity.toFixed(3);

              ringEl.setAttribute("cx", coords.x.toString());
              ringEl.setAttribute("cy", coords.y.toString());
              ringEl.style.opacity = (opacity * 0.5).toFixed(3);
            } else {
              lineEl.style.opacity = "0";
              dotEl.style.opacity = "0";
              ringEl.style.opacity = "0";
            }
          }

          // 2. Update compact / mobile unified cards inside EngineeringChapter
          const compactCard = compactCardRefs?.current?.[id];
          if (compactCard) {
            if (opacity > 0.005) {
              compactCard.style.opacity = opacity.toFixed(3);
              compactCard.style.transform = `translateY(${((1 - opacity) * 10).toFixed(1)}px)`;
              compactCard.style.visibility = "visible";
            } else {
              compactCard.style.opacity = "0";
              compactCard.style.visibility = "hidden";
            }
          }
        }
      },
    }),
    [compactCardRefs]
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      aria-label="Anotaciones técnicas de ingeniería aplicada"
    >
      {/* Decorative SVG for desktop connector lines and anchor markers */}
      <svg
        className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
        aria-hidden="true"
      >
        <defs>
          <radialGradient
            id="anchor-glow"
            cx="50%"
            cy="50%"
            r="50%"
            fx="50%"
            fy="50%"
          >
            <stop offset="0%" stopColor="#dc2626" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
          </radialGradient>
        </defs>

        {ENGINEERING_ANNOTATIONS.map((item) => (
          <g key={`svg-${item.id}`}>
            {/* Pulsing ring indicator */}
            <circle
              ref={(el) => {
                svgRingRefs.current[item.id] = el;
              }}
              r="9"
              fill="url(#anchor-glow)"
              stroke="#dc2626"
              strokeWidth="1"
              strokeDasharray="2,2"
              opacity="0"
            />
            {/* Solid anchor core dot */}
            <circle
              ref={(el) => {
                svgDotRefs.current[item.id] = el;
              }}
              r="3.5"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="1"
              opacity="0"
            />
            {/* Stepped connector line */}
            <path
              ref={(el) => {
                svgLineRefs.current[item.id] = el;
              }}
              fill="none"
              stroke="rgba(255, 255, 255, 0.42)"
              strokeWidth="1.2"
              strokeDasharray="3,3"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0"
            />
          </g>
        ))}
      </svg>

      {/* Desktop Callout Cards (positioned absolutely in screen pixels within safe bounds) */}
      <div className="hidden lg:block">
        {ENGINEERING_ANNOTATIONS.map((item) => (
          <div
            key={`desktop-${item.id}`}
            ref={(el) => {
              desktopCardRefs.current[item.id] = el;
            }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${CARD_WIDTH}px`,
              opacity: 0,
              visibility: "hidden",
            }}
            className="rounded border border-neutral-800/90 bg-neutral-950/85 p-3.5 shadow-2xl backdrop-blur-md transition-shadow hover:border-neutral-700"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-red-500">
                {item.number}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-neutral-500">
                Pilar técnico
              </span>
            </div>
            <h3 className="text-sm font-bold tracking-tight text-white">
              {item.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-300">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
});

export default EngineeringOverlay;
