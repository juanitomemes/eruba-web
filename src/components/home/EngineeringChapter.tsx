"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import ChapterEditorialLayout from "./ChapterEditorialLayout";
import { DRILLING_CONTENT } from "@/lib/drillingContent";
import {
  ENGINEERING_ANNOTATIONS,
  ANNOTATION_IDS,
  type AnnotationId,
} from "@/lib/engineeringAnnotations";
import { interval } from "@/lib/drillingTimeline";
import type { LayoutProfile } from "@/lib/experienceLayout";

export interface EngineeringChapterHandle {
  updateCompactPillars: (
    engineeringProgress: number,
    chapterOpacity?: number
  ) => void;
}

interface EngineeringChapterProps {
  layoutProfile?: LayoutProfile;
}

/**
 * Deterministic sequential intervals for the four engineering pillars on compact
 * viewports so each pillar appears individually inside a single CSS Grid cell
 * (eliminating the 4-card vertical pileup and dead layout height while keeping
 * every title and description 100% complete and readable).
 */
const COMPACT_PILLAR_RANGES: Record<
  AnnotationId,
  readonly [number, number]
> = {
  planning: [0.15, 0.36],
  analysis: [0.36, 0.54],
  control: [0.54, 0.72],
  supervision: [0.72, 1.0],
};

const COMPACT_PILLAR_FADE = 0.04;

function getCompactPillarOpacity(
  id: AnnotationId,
  engineeringProgress: number
): number {
  const [start, end] = COMPACT_PILLAR_RANGES[id];
  const fadeIn = interval(engineeringProgress, start, start + COMPACT_PILLAR_FADE);
  if (id === "supervision") {
    return fadeIn;
  }
  const fadeOut = interval(engineeringProgress, end - COMPACT_PILLAR_FADE, end);
  return fadeIn * (1 - fadeOut);
}

function getActiveCompactPillarId(
  engineeringProgress: number
): AnnotationId | null {
  if (engineeringProgress < COMPACT_PILLAR_RANGES.planning[0]) return null;
  for (let i = ANNOTATION_IDS.length - 1; i >= 0; i--) {
    const id = ANNOTATION_IDS[i];
    if (engineeringProgress >= COMPACT_PILLAR_RANGES[id][0]) return id;
  }
  return "planning";
}

/**
 * Chapter 04: Ingeniería aplicada
 *
 * - Desktop (`desktop_wide`, `desktop_constrained`): Renders chapter narrative only;
 *   the four pillars are presented as floating technical callouts inside EngineeringOverlay
 *   (avoiding duplicate semantic pillar lists in the DOM).
 * - Compact (`compact_portrait`, `compact_landscape`): Renders the four pillars sequentially
 *   in a single shared CSS Grid cell beneath the paragraph, preserving full descriptions
 *   without truncation, line-clamp, or vertical overflow.
 */
const EngineeringChapter = forwardRef<
  EngineeringChapterHandle,
  EngineeringChapterProps
>(function EngineeringChapter({ layoutProfile = "desktop_wide" }, ref) {
  const { engineering } = DRILLING_CONTENT;
  const isCompactLayout =
    layoutProfile === "compact_portrait" ||
    layoutProfile === "compact_landscape";
  const isLandscapeCompact = layoutProfile === "compact_landscape";

  const cardRefs = useRef<Record<AnnotationId, HTMLLIElement | null>>({
    planning: null,
    analysis: null,
    control: null,
    supervision: null,
  });

  const barRefs = useRef<Record<AnnotationId, HTMLSpanElement | null>>({
    planning: null,
    analysis: null,
    control: null,
    supervision: null,
  });

  const lastOpacitiesRef = useRef<Record<AnnotationId, number>>({
    planning: -1,
    analysis: -1,
    control: -1,
    supervision: -1,
  });

  const lastActiveRef = useRef<AnnotationId | null | undefined>(undefined);

  useImperativeHandle(
    ref,
    () => ({
      updateCompactPillars(engineeringProgress: number, chapterOpacity = 1) {
        const isVisible = chapterOpacity > 0.005;
        const activeId = isVisible
          ? getActiveCompactPillarId(engineeringProgress)
          : null;

        for (const id of ANNOTATION_IDS) {
          const opacity = isVisible
            ? getCompactPillarOpacity(id, engineeringProgress)
            : 0;
          if (Math.abs(opacity - lastOpacitiesRef.current[id]) > 0.002) {
            lastOpacitiesRef.current[id] = opacity;
            const el = cardRefs.current[id];
            if (el) {
              if (opacity > 0.005) {
                el.style.opacity = opacity.toFixed(3);
                el.style.transform = `translate3d(0, ${((1 - opacity) * 10).toFixed(1)}px, 0)`;
                el.style.visibility = "visible";
              } else {
                el.style.opacity = "0";
                el.style.transform = "translate3d(0, 10px, 0)";
                el.style.visibility = "hidden";
              }
            }
          }
        }

        if (activeId !== lastActiveRef.current) {
          lastActiveRef.current = activeId;
          for (const id of ANNOTATION_IDS) {
            const bar = barRefs.current[id];
            if (bar) {
              bar.style.backgroundColor =
                id === activeId ? "#dc2626" : "rgba(255, 255, 255, 0.2)";
            }
          }
        }
      },
    }),
    []
  );

  return (
    <ChapterEditorialLayout layoutProfile={layoutProfile}>
      <p
        className={
          isLandscapeCompact
            ? "mb-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-neutral-400"
            : "mb-3 text-xs font-semibold uppercase tracking-[0.28em] text-neutral-400 md:mb-4 md:text-sm"
        }
      >
        {engineering.eyebrow}
      </p>
      <div
        className={
          isLandscapeCompact
            ? "mb-3 h-[2px] w-10 bg-red-600"
            : "mb-4 h-[2px] w-12 bg-red-600 md:mb-6"
        }
      />
      <h2
        className={
          isLandscapeCompact
            ? "text-xl font-black leading-tight text-white"
            : "text-2xl font-black leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl"
        }
      >
        {engineering.headline}
      </h2>
      <p
        className={
          isLandscapeCompact
            ? "mt-2.5 max-w-md text-xs leading-relaxed text-neutral-300"
            : "mt-3.5 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base md:mt-5 md:text-lg"
        }
      >
        {engineering.body}
      </p>

      {/* Compact sequential pillars inside shared editorial flow (desktop renders via EngineeringOverlay) */}
      {isCompactLayout && (
        <>
          <div className="mt-4 flex items-center gap-2" aria-hidden="true">
            {ENGINEERING_ANNOTATIONS.map((item) => (
              <span
                key={`pillar-ind-${item.id}`}
                ref={(el) => {
                  barRefs.current[item.id] = el;
                }}
                style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
                className="h-[2px] w-7 transition-colors duration-200"
              />
            ))}
          </div>

          <ol
            aria-label="Pilares de ingeniería aplicada"
            className="mt-3 grid"
          >
            {ENGINEERING_ANNOTATIONS.map((item) => (
              <li
                key={`compact-pillar-${item.id}`}
                ref={(el) => {
                  cardRefs.current[item.id] = el;
                }}
                style={{
                  opacity: 0,
                  visibility: "hidden",
                  transform: "translate3d(0, 10px, 0)",
                }}
                className={
                  isLandscapeCompact
                    ? "col-start-1 row-start-1 rounded border border-neutral-800/90 bg-neutral-900/70 p-3"
                    : "col-start-1 row-start-1 rounded border border-neutral-800/90 bg-neutral-900/70 p-4"
                }
              >
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-red-600"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-bold text-red-500">
                    {item.number} / 04
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-neutral-300 sm:text-sm">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </>
      )}
    </ChapterEditorialLayout>
  );
});

export default EngineeringChapter;
