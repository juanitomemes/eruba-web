"use client";

import type { RefObject } from "react";
import { DRILLING_CONTENT } from "@/lib/drillingContent";
import {
  ENGINEERING_ANNOTATIONS,
  type AnnotationId,
} from "@/lib/engineeringAnnotations";

interface EngineeringChapterProps {
  isCompact?: boolean;
  compactCardRefs?: RefObject<Record<AnnotationId, HTMLDivElement | null>>;
}

/**
 * Chapter 04: Ingeniería aplicada
 *
 * Semantic layout:
 * - Desktop: Left-aligned narrative (h2, body), leaving right side for persistent 3D bit & cutaway,
 *   with technical callouts and SVG connector lines rendered by EngineeringOverlay.
 * - Compact / Mobile: Unified layout in content column. Directly beneath the paragraph,
 *   the 4 technical pillars are rendered in a coordinated 2x2 grid without text overlap,
 *   with full titles (no truncate) and full descriptions (no line-clamp-2).
 */
export default function EngineeringChapter({
  compactCardRefs,
}: EngineeringChapterProps) {
  const { engineering } = DRILLING_CONTENT;

  return (
    <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
      <div className="max-w-lg">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-neutral-400 md:text-sm">
          {engineering.eyebrow}
        </p>
        <div className="mb-6 h-[2px] w-12 bg-red-600" />
        <h2 className="text-2xl font-black leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
          {engineering.headline}
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base md:text-lg">
          {engineering.body}
        </p>

        {/* Coordinated compact / mobile pillars in unified document flow (hidden on desktop where floating callouts take over) */}
        <div
          className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:hidden"
          role="list"
          aria-label="Pilares de ingeniería aplicada"
        >
          {ENGINEERING_ANNOTATIONS.map((item) => (
            <div
              key={`compact-pillar-${item.id}`}
              ref={(el) => {
                if (compactCardRefs?.current) {
                  compactCardRefs.current[item.id] = el;
                }
              }}
              style={{ opacity: 0, visibility: "hidden" }}
              className="rounded border border-neutral-800/90 bg-neutral-950/90 p-3 shadow-lg backdrop-blur-md"
              role="listitem"
            >
              <div className="mb-1.5 flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-red-600"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-bold text-red-500">
                  {item.number}
                </span>
                <h3 className="text-sm font-bold text-white">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-neutral-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
