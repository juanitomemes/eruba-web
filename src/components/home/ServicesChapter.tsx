"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import ChapterEditorialLayout from "./ChapterEditorialLayout";
import { DRILLING_CONTENT, type ServiceId } from "@/lib/drillingContent";
import {
  SERVICE_IDS,
  getServicesProgressionState,
} from "@/lib/servicesTimeline";
import type { LayoutProfile } from "@/lib/experienceLayout";

export interface ServicesChapterHandle {
  update: (servicesProgress: number) => void;
}

interface ServicesChapterProps {
  layoutProfile?: LayoutProfile;
}

/**
 * Chapter 05: Servicios (Immersive sequential HTML presentation)
 * Renders inside the shared ChapterEditorialLayout region across all profiles.
 */
const ServicesChapter = forwardRef<ServicesChapterHandle, ServicesChapterProps>(
  function ServicesChapter({ layoutProfile = "desktop_wide" }, ref) {
    const { services } = DRILLING_CONTENT;
    const isLandscapeCompact = layoutProfile === "compact_landscape";

    const itemRefs = useRef<Record<ServiceId, HTMLLIElement | null>>({
      drilling: null,
      maintenance: null,
      consulting: null,
      drilling_training: null,
      safety_training: null,
    });

    const indicatorRefs = useRef<Record<ServiceId, HTMLSpanElement | null>>({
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

    const lastActiveIdRef = useRef<ServiceId | null | undefined>(undefined);

    useImperativeHandle(
      ref,
      () => ({
        update(servicesProgress: number) {
          const state = getServicesProgressionState(servicesProgress);

          for (const id of SERVICE_IDS) {
            const opacity = state.opacities[id];
            const prevOpacity = lastOpacitiesRef.current[id];

            if (Math.abs(opacity - prevOpacity) > 0.002) {
              lastOpacitiesRef.current[id] = opacity;
              const el = itemRefs.current[id];
              if (el) {
                if (opacity > 0.005) {
                  el.style.opacity = opacity.toFixed(3);
                  el.style.transform = `translate3d(0, ${((1 - opacity) * 14).toFixed(1)}px, 0)`;
                  el.style.visibility = "visible";
                } else {
                  el.style.opacity = "0";
                  el.style.transform = "translate3d(0, 14px, 0)";
                  el.style.visibility = "hidden";
                }
              }
            }
          }

          if (state.activeServiceId !== lastActiveIdRef.current) {
            lastActiveIdRef.current = state.activeServiceId;
            for (const id of SERVICE_IDS) {
              const bar = indicatorRefs.current[id];
              if (bar) {
                const isActive = id === state.activeServiceId;
                bar.style.backgroundColor = isActive
                  ? "#dc2626"
                  : "rgba(255, 255, 255, 0.2)";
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
          {services.eyebrow}
        </p>
        <div
          className={
            isLandscapeCompact
              ? "mb-2.5 h-[2px] w-10 bg-red-600"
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
          {services.headline}
        </h2>
        <p
          className={
            isLandscapeCompact
              ? "mt-2 max-w-md text-xs leading-relaxed text-neutral-300"
              : "mt-3.5 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base md:mt-4 md:text-lg"
          }
        >
          {services.body}
        </p>

        {/* Subtle non-interactive sequential indicator for the 5 services */}
        <div
          className={
            isLandscapeCompact
              ? "mt-3 flex items-center gap-1.5"
              : "mt-4 flex items-center gap-2 md:mt-6"
          }
          aria-hidden="true"
        >
          {services.items.map((item) => (
            <span
              key={`indicator-${item.id}`}
              ref={(el) => {
                indicatorRefs.current[item.id] = el;
              }}
              style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
              className="h-[2px] w-7 transition-colors duration-200 sm:w-8"
            />
          ))}
        </div>

        {/* Single-cell CSS grid stacks the 5 services sequentially in unified flow */}
        <ol
          aria-label="Líneas de servicio de Eru-BA"
          className={isLandscapeCompact ? "mt-2.5 grid" : "mt-3.5 grid md:mt-5"}
        >
          {services.items.map((item) => (
            <li
              key={item.id}
              ref={(el) => {
                itemRefs.current[item.id] = el;
              }}
              style={{
                opacity: 0,
                visibility: "hidden",
                transform: "translate3d(0, 14px, 0)",
              }}
              className={
                isLandscapeCompact
                  ? "col-start-1 row-start-1 rounded border border-neutral-800/90 bg-neutral-900/75 p-3"
                  : "col-start-1 row-start-1 rounded border border-neutral-800/90 bg-neutral-950/85 p-4 backdrop-blur-md sm:p-5"
              }
            >
              <div className="mb-1.5 flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-red-500">
                  {item.number} / 05
                </span>
                <span
                  className="h-px w-6 bg-red-600/70"
                  aria-hidden="true"
                />
              </div>
              <h3
                className={
                  isLandscapeCompact
                    ? "text-sm font-bold leading-snug text-white"
                    : "text-base font-bold leading-snug text-white sm:text-xl"
                }
              >
                {item.title}
              </h3>
              <p
                className={
                  isLandscapeCompact
                    ? "mt-1 text-xs leading-relaxed text-neutral-300"
                    : "mt-1.5 text-xs leading-relaxed text-neutral-300 sm:text-base"
                }
              >
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </ChapterEditorialLayout>
    );
  }
);

export default ServicesChapter;
