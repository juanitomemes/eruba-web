"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import {
  ENGINEERING_ANNOTATIONS,
  ANNOTATION_IDS,
  CARD_WIDTH,
  type AnnotationId,
  type ProjectedAnnotationsMap,
  type MeasuredCardDimensionsMap,
  computeDesktopAnnotationLayout,
  getAnnotationOpacity,
} from "@/lib/engineeringAnnotations";

export interface EngineeringOverlayHandle {
  update: (
    engineeringProgress: number,
    projectedCoords: ProjectedAnnotationsMap,
    chapterOpacity?: number,
    reservedLeftPx?: number
  ) => void;
}

interface EngineeringOverlayProps {
  /** Only render desktop floating callouts and SVG connectors on desktop layout profiles */
  enabled: boolean;
}

/**
 * Technical annotations overlay for Chapter 04 (Ingeniería aplicada) on desktop profiles.
 *
 * Calibrated Placement:
 * - Observes actual rendered card dimensions via ResizeObserver (cached in ref, zero per-frame reads).
 * - Resolves both intra-column and cross-column collisions while respecting real editorial bounds.
 * - Attaches thin neutral connectors cleanly to measured outer card edges.
 */
const EngineeringOverlay = forwardRef<
  EngineeringOverlayHandle,
  EngineeringOverlayProps
>(function EngineeringOverlay({ enabled }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const regionSizeRef = useRef({ width: 1280, height: 720 });
  const measuredCardsRef = useRef<MeasuredCardDimensionsMap>({});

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

  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    const measureAll = () => {
      regionSizeRef.current.width = container.clientWidth || 1280;
      regionSizeRef.current.height = container.clientHeight || 720;

      for (const id of ANNOTATION_IDS) {
        const card = desktopCardRefs.current[id];
        if (card) {
          const w = card.offsetWidth;
          const h = card.offsetHeight;
          if (w > 40 && h > 40) {
            measuredCardsRef.current[id] = { width: w, height: h };
          }
        }
      }
    };

    measureAll();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measureAll);
      observer.observe(container);
      for (const id of ANNOTATION_IDS) {
        const card = desktopCardRefs.current[id];
        if (card) observer.observe(card);
      }
      return () => observer.disconnect();
    }

    window.addEventListener("resize", measureAll, { passive: true });
    return () => window.removeEventListener("resize", measureAll);
  }, [enabled]);

  useImperativeHandle(
    ref,
    () => ({
      update(
        engineeringProgress: number,
        projectedCoords: ProjectedAnnotationsMap,
        chapterOpacity = 1,
        reservedLeftPx?: number
      ) {
        if (!enabled) return;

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

            if (desktopCard) {
              desktopCard.style.opacity = "0";
              desktopCard.style.visibility = "hidden";
              desktopCard.style.pointerEvents = "none";
            }
            if (lineEl) lineEl.style.opacity = "0";
            if (dotEl) dotEl.style.opacity = "0";
            if (ringEl) ringEl.style.opacity = "0";
          }
          return;
        }

        isHiddenRef.current = false;

        const { width, height } = regionSizeRef.current;
        const desktopLayout = computeDesktopAnnotationLayout(
          projectedCoords,
          width,
          height,
          measuredCardsRef.current,
          reservedLeftPx
        );

        for (const annotation of ENGINEERING_ANNOTATIONS) {
          const id = annotation.id;
          const opacity = getAnnotationOpacity(id, engineeringProgress);
          const effectiveOpacity = opacity * chapterOpacity;
          const coords = projectedCoords[id];
          const layout = desktopLayout[id];

          const desktopCard = desktopCardRefs.current[id];
          const lineEl = svgLineRefs.current[id];
          const dotEl = svgDotRefs.current[id];
          const ringEl = svgRingRefs.current[id];

          if (desktopCard) {
            if (effectiveOpacity > 0.005) {
              desktopCard.style.opacity = effectiveOpacity.toFixed(3);
              desktopCard.style.transform = `translate3d(${layout.cardX}px, ${layout.cardY}px, 0)`;
              desktopCard.style.visibility = "visible";
              desktopCard.style.pointerEvents =
                effectiveOpacity > 0.5 ? "auto" : "none";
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
              effectiveOpacity > 0.005
            ) {
              const midX = Math.round((coords.x + layout.attachX) / 2);
              const pathData = `M ${coords.x} ${coords.y} L ${midX} ${coords.y} L ${midX} ${layout.attachY} L ${layout.attachX} ${layout.attachY}`;

              lineEl.setAttribute("d", pathData);
              lineEl.style.opacity = (effectiveOpacity * 0.85).toFixed(3);

              dotEl.setAttribute("cx", coords.x.toString());
              dotEl.setAttribute("cy", coords.y.toString());
              dotEl.style.opacity = effectiveOpacity.toFixed(3);

              ringEl.setAttribute("cx", coords.x.toString());
              ringEl.setAttribute("cy", coords.y.toString());
              ringEl.style.opacity = (effectiveOpacity * 0.6).toFixed(3);
            } else {
              lineEl.style.opacity = "0";
              dotEl.style.opacity = "0";
              ringEl.style.opacity = "0";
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
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      aria-label="Anotaciones técnicas de ingeniería aplicada"
    >
      {/* Decorative SVG for desktop connector lines and anchor markers */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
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
            <stop offset="0%" stopColor="#dc2626" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
          </radialGradient>
        </defs>

        {ENGINEERING_ANNOTATIONS.map((item) => (
          <g key={`svg-${item.id}`}>
            <circle
              ref={(el) => {
                svgRingRefs.current[item.id] = el;
              }}
              r="9"
              fill="url(#anchor-glow)"
              stroke="#dc2626"
              strokeWidth="1.1"
              strokeDasharray="2,2"
              opacity="0"
            />
            <circle
              ref={(el) => {
                svgDotRefs.current[item.id] = el;
              }}
              r="3.5"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="1.1"
              opacity="0"
            />
            <path
              ref={(el) => {
                svgLineRefs.current[item.id] = el;
              }}
              fill="none"
              stroke="rgba(255, 255, 255, 0.54)"
              strokeWidth="1.25"
              strokeDasharray="3,3"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0"
            />
          </g>
        ))}
      </svg>

      {/* Desktop Callout Cards positioned in sceneRegion local pixels */}
      <div role="list" aria-label="Pilares de ingeniería aplicada">
        {ENGINEERING_ANNOTATIONS.map((item) => (
          <div
            key={`desktop-${item.id}`}
            role="listitem"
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
            className="rounded border border-neutral-700/80 bg-neutral-950/90 p-3.5 shadow-2xl backdrop-blur-md"
          >
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-red-500">
                {item.number}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                Pilar técnico
              </span>
            </div>
            <h3 className="text-sm font-bold tracking-tight text-white">
              {item.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-200">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
});

export default EngineeringOverlay;
