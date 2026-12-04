"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { DRILLING_CONTENT, type ServiceId } from "@/lib/drillingContent";
import {
  SERVICE_IDS,
  getServicesProgressionState,
} from "@/lib/servicesTimeline";

export interface ServicesChapterHandle {
  update: (servicesProgress: number) => void;
}

/**
 * Chapter 05: Servicios (Immersive sequential HTML presentation)
 *
 * Semantic & visual layout:
 * - Desktop: Left-aligned narrative block preserving right-hand 3D stage and negative space.
 * - Compact / Mobile: Single active service presentation stacked inside a shared CSS Grid cell
 *   directly beneath the chapter intro (no simultaneous 5-card pileup, no competing absolute layers).
 * - Scroll-driven and deterministic via imperative handle (zero React state updates per frame).
 */
const ServicesChapter = forwardRef<ServicesChapterHandle>(
  function ServicesChapter(_props, ref) {
    const { services } = DRILLING_CONTENT;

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
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="max-w-lg">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-neutral-400 md:text-sm">
            {services.eyebrow}
          </p>
          <div className="mb-6 h-[2px] w-12 bg-red-600" />
          <h2 className="text-2xl font-black leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
            {services.headline}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base md:text-lg">
            {services.body}
          </p>

          {/* Subtle non-interactive sequential indicator for the 5 services */}
          <div
            className="mt-6 flex items-center gap-2"
            aria-hidden="true"
          >
            {services.items.map((item) => (
              <span
                key={`indicator-${item.id}`}
                ref={(el) => {
                  indicatorRefs.current[item.id] = el;
                }}
                style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }}
                className="h-[2px] w-8 transition-colors duration-200"
              />
            ))}
          </div>

          {/* Single-cell CSS grid stacks the 5 services sequentially in unified flow */}
          <ol
            aria-label="Líneas de servicio de Eru-BA"
            className="mt-5 grid"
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
                className="col-start-1 row-start-1 rounded border border-neutral-800/90 bg-neutral-950/85 p-4 backdrop-blur-md sm:p-5"
              >
                <div className="mb-2 flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-red-500">
                    {item.number} / 05
                  </span>
                  <span
                    className="h-px w-6 bg-red-600/70"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-lg font-bold leading-snug text-white sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-neutral-300 sm:text-base">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }
);

export default ServicesChapter;
