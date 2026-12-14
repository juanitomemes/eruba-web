"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Navbar from "@/components/layouts/Navbar";
import ImmersiveViewport from "./ImmersiveViewport";
import ChapterEditorialLayout from "./ChapterEditorialLayout";
import Hero from "./Hero";
import SubsurfaceChapter from "./SubsurfaceChapter";
import EngineeringChapter, {
  type EngineeringChapterHandle,
} from "./EngineeringChapter";
import EngineeringOverlay, {
  type EngineeringOverlayHandle,
} from "./EngineeringOverlay";
import ServicesChapter, {
  type ServicesChapterHandle,
} from "./ServicesChapter";
import ServicesVisualOverlay, {
  type ServicesVisualOverlayHandle,
} from "./ServicesVisualOverlay";
import AquiferChapter from "./AquiferChapter";
import AquiferVisualOverlay, {
  type AquiferVisualOverlayHandle,
} from "./AquiferVisualOverlay";
import StaticDrillingExperience from "./StaticDrillingExperience";
import { useExperienceMode } from "@/hooks/useExperienceMode";
import { DRILLING_CONTENT } from "@/lib/drillingContent";
import {
  ChapterId,
  getActiveChapter,
  getLegacyProgress,
  getEngineeringProgress,
  getServicesProgress,
  getAquiferProgress,
  getChapterVisibility,
} from "@/lib/drillingTimeline";
import {
  type ProjectedAnnotationsMap,
  type ProjectedPoint2D,
  createDefaultProjectedMap,
} from "@/lib/engineeringAnnotations";

const DrillingScene = dynamic(
  () => import("@/components/three/DrillingScene"),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-neutral-950" aria-hidden="true" />
    ),
  }
);

gsap.registerPlugin(ScrollTrigger);

const emptySubscribe = () => () => {};
const getClientMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

export default function DrillingExperience() {
  const {
    profile,
    layoutProfile,
    layoutConfig,
    config,
    isCompact,
    isStatic,
    manualFallback,
    triggerFallback,
    triggerWebGLFallback,
    triggerOverflowFallback,
  } = useExperienceMode();

  const hasMounted = useSyncExternalStore(
    emptySubscribe,
    getClientMountedSnapshot,
    getServerMountedSnapshot
  );

  const sectionRef = useRef<HTMLElement>(null);
  const sceneRegionRef = useRef<HTMLDivElement>(null);
  const editorialRegionRef = useRef<HTMLDivElement>(null);

  const heroHeaderRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const conclusionRef = useRef<HTMLParagraphElement>(null);
  const subsurfaceRef = useRef<HTMLDivElement>(null);
  const engineeringRef = useRef<HTMLDivElement>(null);
  const engineeringOverlayWrapRef = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const aquiferRef = useRef<HTMLDivElement>(null);

  // Motion and timeline progress refs (zero React re-renders per scroll frame)
  const progressRef = useRef(0);
  const engineeringProgressRef = useRef(0);
  const engineeringOpacityRef = useRef(0);
  const servicesProgressRef = useRef(0);
  const servicesOpacityRef = useRef(0);
  const aquiferProgressRef = useRef(0);
  const lastGlobalProgressRef = useRef(0);
  const projectedCoordsRef = useRef<ProjectedAnnotationsMap>(
    createDefaultProjectedMap()
  );
  const sceneSubjectCoordRef = useRef<ProjectedPoint2D>({
    x: 0,
    y: 0,
    visible: false,
  });
  const reservedEditorialRightRef = useRef<number | undefined>(undefined);

  const engineeringChapterRef = useRef<EngineeringChapterHandle>(null);
  const overlayRef = useRef<EngineeringOverlayHandle>(null);
  const servicesChapterRef = useRef<ServicesChapterHandle>(null);
  const servicesVisualOverlayRef = useRef<ServicesVisualOverlayHandle>(null);
  const aquiferVisualOverlayRef = useRef<AquiferVisualOverlayHandle>(null);
  const aquiferAtmosphereRef = useRef<HTMLDivElement>(null);
  const activeChapterRef = useRef<ChapterId>("hero");

  // Keep latest profile/layoutConfig accessible inside single ScrollTrigger without recreating it on resize
  const profileRef = useRef(profile);
  const layoutConfigRef = useRef(layoutConfig);
  const prevTimelineHeightRef = useRef(config.timelineHeight);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const updateFnRef = useRef<((globalProgress: number) => void) | null>(null);

  useEffect(() => {
    profileRef.current = profile;
    layoutConfigRef.current = layoutConfig;
  }, [profile, layoutConfig]);

  // Measure actual desktop editorial safe right edge for EngineeringOverlay via ResizeObserver
  useEffect(() => {
    if (isStatic || !layoutConfig.useDesktopCallouts) {
      reservedEditorialRightRef.current = undefined;
      return;
    }

    const measureEditorialRight = () => {
      const sceneEl = sceneRegionRef.current;
      const engEl = engineeringRef.current;
      if (!sceneEl || !engEl) return;
      // Inner editorial column lives inside ChapterEditorialLayout > max-w-7xl > measureDiv
      const measureEl = engEl.querySelector("h2")?.parentElement;
      if (!measureEl) return;
      const sceneRect = sceneEl.getBoundingClientRect();
      const textRect = measureEl.getBoundingClientRect();
      const rightOffset = textRect.right - sceneRect.left;
      if (Number.isFinite(rightOffset) && rightOffset > 200) {
        reservedEditorialRightRef.current = Math.round(rightOffset);
      }
    };

    const rafId = window.requestAnimationFrame(measureEditorialRight);

    if (typeof ResizeObserver !== "undefined" && sceneRegionRef.current) {
      const obs = new ResizeObserver(measureEditorialRight);
      obs.observe(sceneRegionRef.current);
      return () => {
        window.cancelAnimationFrame(rafId);
        obs.disconnect();
      };
    }

    window.addEventListener("resize", measureEditorialRight, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measureEditorialRight);
    };
  }, [isStatic, layoutConfig.useDesktopCallouts, layoutProfile]);

  // Reconcile accessibility attributes when EngineeringOverlay mounts/unmounts across desktop/compact transitions
  useEffect(() => {
    if (isStatic) return;
    const wrap = engineeringOverlayWrapRef.current;
    if (!wrap) return;
    if (activeChapterRef.current === "engineering") {
      wrap.removeAttribute("aria-hidden");
      wrap.removeAttribute("inert");
    } else if (!wrap.contains(document.activeElement)) {
      wrap.setAttribute("aria-hidden", "true");
      wrap.setAttribute("inert", "");
    }
  }, [isStatic, layoutConfig.useDesktopCallouts]);

  // Main single ScrollTrigger lifecycle (mounts once while immersive)
  useEffect(() => {
    if (isStatic) return;

    const section = sectionRef.current;
    const heroHeader = heroHeaderRef.current;
    const hero = heroRef.current;
    const intro = introRef.current;
    const conclusion = conclusionRef.current;
    const subsurface = subsurfaceRef.current;
    const engineering = engineeringRef.current;
    const services = servicesRef.current;
    const aquifer = aquiferRef.current;
    if (
      !section ||
      !heroHeader ||
      !hero ||
      !intro ||
      !conclusion ||
      !subsurface ||
      !engineering ||
      !services ||
      !aquifer
    )
      return;

    const setChapterAccessibility = (chapter: ChapterId) => {
      const applyState = (el: HTMLElement | null, isActive: boolean) => {
        if (!el) return;
        if (isActive) {
          el.removeAttribute("aria-hidden");
          el.removeAttribute("inert");
        } else {
          // Never apply aria-hidden / inert to a container holding active keyboard focus
          if (!el.contains(document.activeElement)) {
            el.setAttribute("aria-hidden", "true");
            el.setAttribute("inert", "");
          }
        }
      };

      applyState(heroHeader, chapter === "hero");
      applyState(hero, chapter === "hero");
      applyState(intro, chapter === "intro");
      applyState(subsurface, chapter === "subsurface");
      applyState(engineering, chapter === "engineering");
      applyState(engineeringOverlayWrapRef.current, chapter === "engineering");
      applyState(services, chapter === "services");
      applyState(aquifer, chapter === "aquifer");
    };

    const handleFocusOut =
      (chapter: ChapterId, el: HTMLElement) => (e: FocusEvent) => {
        if (activeChapterRef.current !== chapter) {
          const nextTarget = e.relatedTarget as Node | null;
          if (!nextTarget || !el.contains(nextTarget)) {
            el.setAttribute("aria-hidden", "true");
            el.setAttribute("inert", "");
          }
        }
      };

    const heroHeaderFocusOut = handleFocusOut("hero", heroHeader);
    const heroFocusOut = handleFocusOut("hero", hero);
    const introFocusOut = handleFocusOut("intro", intro);
    const subsurfaceFocusOut = handleFocusOut("subsurface", subsurface);
    const engineeringFocusOut = handleFocusOut("engineering", engineering);
    const engineeringOverlayEl = engineeringOverlayWrapRef.current;
    const engineeringOverlayFocusOut = engineeringOverlayEl
      ? handleFocusOut("engineering", engineeringOverlayEl)
      : null;
    const servicesFocusOut = handleFocusOut("services", services);
    const aquiferFocusOut = handleFocusOut("aquifer", aquifer);

    heroHeader.addEventListener("focusout", heroHeaderFocusOut);
    hero.addEventListener("focusout", heroFocusOut);
    intro.addEventListener("focusout", introFocusOut);
    subsurface.addEventListener("focusout", subsurfaceFocusOut);
    engineering.addEventListener("focusout", engineeringFocusOut);
    if (engineeringOverlayEl && engineeringOverlayFocusOut) {
      engineeringOverlayEl.addEventListener(
        "focusout",
        engineeringOverlayFocusOut
      );
    }
    services.addEventListener("focusout", servicesFocusOut);
    aquifer.addEventListener("focusout", aquiferFocusOut);

    const lastVisibility = {
      hero: -1,
      intro: -1,
      conclusion: -1,
      subsurface: -1,
      engineering: -1,
      services: -1,
      aquifer: -1,
    };

    const update = (globalProgress: number) => {
      const activeProfile = profileRef.current;
      lastGlobalProgressRef.current = globalProgress;

      const legacyProgress = getLegacyProgress(globalProgress, activeProfile);
      progressRef.current = legacyProgress;

      const engineeringProgress = getEngineeringProgress(
        globalProgress,
        activeProfile
      );
      engineeringProgressRef.current = engineeringProgress;

      const servicesProgress = getServicesProgress(
        globalProgress,
        activeProfile
      );
      servicesProgressRef.current = servicesProgress;

      const aquiferProgress = getAquiferProgress(globalProgress, activeProfile);
      aquiferProgressRef.current = aquiferProgress;

      const visibility = getChapterVisibility(globalProgress, activeProfile);
      engineeringOpacityRef.current = visibility.engineeringOpacity;
      servicesOpacityRef.current = visibility.servicesOpacity;

      // Engineering desktop callouts (with measured editorial bounds) & compact sequential pillars
      overlayRef.current?.update(
        engineeringProgress,
        projectedCoordsRef.current,
        visibility.engineeringOpacity,
        reservedEditorialRightRef.current
      );
      engineeringChapterRef.current?.updateCompactPillars(
        engineeringProgress,
        visibility.engineeringOpacity
      );

      // Services sequential card & model-aligned decorative SVG overlay
      servicesChapterRef.current?.update(servicesProgress);
      servicesVisualOverlayRef.current?.update(
        servicesProgress,
        visibility.servicesOpacity,
        sceneSubjectCoordRef.current
      );

      // Aquifer discrete desktop marker & cool atmospheric depth accent
      aquiferVisualOverlayRef.current?.update(
        aquiferProgress,
        visibility.aquiferOpacity
      );
      if (aquiferAtmosphereRef.current) {
        const atmoOpacity =
          aquiferProgress > 0.28
            ? Math.min(1, (aquiferProgress - 0.28) / 0.44) * 0.22
            : 0;
        aquiferAtmosphereRef.current.style.opacity = atmoOpacity.toFixed(3);
      }

      const targetChapter = getActiveChapter(globalProgress, activeProfile);
      if (targetChapter !== activeChapterRef.current) {
        activeChapterRef.current = targetChapter;
        setChapterAccessibility(targetChapter);
      }

      if (Math.abs(visibility.heroOpacity - lastVisibility.hero) > 0.001) {
        lastVisibility.hero = visibility.heroOpacity;
        const heroPointer = visibility.heroOpacity > 0.5 ? "auto" : "none";
        gsap.set(heroHeader, {
          autoAlpha: visibility.heroOpacity,
          pointerEvents: heroPointer,
        });
        gsap.set(hero, {
          autoAlpha: visibility.heroOpacity,
          y: -18 * (1 - visibility.heroOpacity),
          pointerEvents: heroPointer,
        });
      }
      if (Math.abs(visibility.introOpacity - lastVisibility.intro) > 0.001) {
        lastVisibility.intro = visibility.introOpacity;
        gsap.set(intro, {
          autoAlpha: visibility.introOpacity,
          y: 20 * (1 - visibility.introOpacity),
        });
      }
      if (
        Math.abs(visibility.conclusionOpacity - lastVisibility.conclusion) >
        0.001
      ) {
        lastVisibility.conclusion = visibility.conclusionOpacity;
        gsap.set(conclusion, {
          autoAlpha: visibility.conclusionOpacity,
          y: 14 * (1 - visibility.conclusionOpacity),
        });
      }
      if (
        Math.abs(visibility.subsurfaceOpacity - lastVisibility.subsurface) >
        0.001
      ) {
        lastVisibility.subsurface = visibility.subsurfaceOpacity;
        gsap.set(subsurface, {
          autoAlpha: visibility.subsurfaceOpacity,
          y: 20 * (1 - visibility.subsurfaceOpacity),
        });
      }
      if (
        Math.abs(visibility.engineeringOpacity - lastVisibility.engineering) >
        0.001
      ) {
        lastVisibility.engineering = visibility.engineeringOpacity;
        gsap.set(engineering, {
          autoAlpha: visibility.engineeringOpacity,
          y: 20 * (1 - visibility.engineeringOpacity),
        });
      }
      if (
        Math.abs(visibility.servicesOpacity - lastVisibility.services) > 0.001
      ) {
        lastVisibility.services = visibility.servicesOpacity;
        gsap.set(services, {
          autoAlpha: visibility.servicesOpacity,
          y: 20 * (1 - visibility.servicesOpacity),
        });
      }
      if (
        Math.abs(visibility.aquiferOpacity - lastVisibility.aquifer) > 0.001
      ) {
        lastVisibility.aquifer = visibility.aquiferOpacity;
        gsap.set(aquifer, {
          autoAlpha: visibility.aquiferOpacity,
          y: 18 * (1 - visibility.aquiferOpacity),
        });
      }
    };

    updateFnRef.current = update;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate: (self) => update(self.progress),
      onRefresh: (self) => update(self.progress),
    });

    triggerRef.current = trigger;

    const initialProgress = trigger.progress;
    const initialChapter = getActiveChapter(initialProgress, profileRef.current);
    activeChapterRef.current = initialChapter;
    setChapterAccessibility(initialChapter);
    update(initialProgress);

    return () => {
      trigger.kill();
      triggerRef.current = null;
      updateFnRef.current = null;
      heroHeader.removeEventListener("focusout", heroHeaderFocusOut);
      hero.removeEventListener("focusout", heroFocusOut);
      intro.removeEventListener("focusout", introFocusOut);
      subsurface.removeEventListener("focusout", subsurfaceFocusOut);
      engineering.removeEventListener("focusout", engineeringFocusOut);
      if (engineeringOverlayEl && engineeringOverlayFocusOut) {
        engineeringOverlayEl.removeEventListener(
          "focusout",
          engineeringOverlayFocusOut
        );
      }
      services.removeEventListener("focusout", servicesFocusOut);
      aquifer.removeEventListener("focusout", aquiferFocusOut);
    };
  }, [isStatic]);

  // Refresh ScrollTrigger cleanly when layoutProfile or timelineHeight changes while preserving narrative progress
  useEffect(() => {
    if (isStatic || !triggerRef.current) return;
    const preservedProgress = lastGlobalProgressRef.current;
    const heightChanged =
      prevTimelineHeightRef.current !== config.timelineHeight;
    prevTimelineHeightRef.current = config.timelineHeight;

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      const trigger = triggerRef.current;
      if (!trigger) return;

      // Only reconcile scroll position when timeline height crossed a desktop/compact boundary
      if (
        heightChanged &&
        preservedProgress > 0.02 &&
        trigger.end > trigger.start
      ) {
        const targetScrollY = Math.round(
          trigger.start + preservedProgress * (trigger.end - trigger.start)
        );
        window.scrollTo({ top: targetScrollY, behavior: "instant" });
        ScrollTrigger.update();
      }

      if (updateFnRef.current) {
        updateFnRef.current(trigger.progress);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isStatic, layoutProfile, config.timelineHeight]);

  // Overflow safety observer for compact profiles AND desktop_constrained (e.g. 200% zoom or large text)
  useEffect(() => {
    if (isStatic || layoutProfile === "desktop_wide") return;
    const editorialEl = editorialRegionRef.current;
    if (!editorialEl) return;

    let cancelled = false;

    const checkEditorialOverflow = () => {
      if (cancelled) return;
      const availableHeight = editorialEl.clientHeight;
      if (availableHeight <= 0) return;

      const chapters = [
        heroRef.current,
        introRef.current,
        subsurfaceRef.current,
        engineeringRef.current,
        servicesRef.current,
        aquiferRef.current,
      ];

      for (const ch of chapters) {
        if (!ch) continue;
        const contentBlock = ch.firstElementChild as HTMLElement | null;
        const measuredHeight = Math.max(
          ch.scrollHeight,
          contentBlock ? contentBlock.scrollHeight : 0
        );
        // 2px subpixel rounding margin: prevents meaningful content clipping
        if (measuredHeight > availableHeight + 2) {
          triggerOverflowFallback();
          return;
        }
      }
    };

    const rafId = window.requestAnimationFrame(checkEditorialOverflow);
    document.fonts?.ready.then(() => {
      if (!cancelled) {
        window.requestAnimationFrame(checkEditorialOverflow);
      }
    });

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(checkEditorialOverflow);
      observer.observe(editorialEl);
      for (const ch of [
        heroRef.current,
        engineeringRef.current,
        servicesRef.current,
        aquiferRef.current,
      ]) {
        if (ch?.firstElementChild) observer.observe(ch.firstElementChild);
      }
      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    }

    window.addEventListener("resize", checkEditorialOverflow, { passive: true });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", checkEditorialOverflow);
    };
  }, [isStatic, layoutProfile, triggerOverflowFallback]);

  // Clean accessible document fallback (reduced motion, WebGL unavailable, manual, or layout constraints)
  if (isStatic) {
    return <StaticDrillingExperience autoFocusHeading={manualFallback} />;
  }

  const handleProjectionUpdate = () => {
    overlayRef.current?.update(
      engineeringProgressRef.current,
      projectedCoordsRef.current,
      engineeringOpacityRef.current,
      reservedEditorialRightRef.current
    );
    servicesVisualOverlayRef.current?.update(
      servicesProgressRef.current,
      servicesOpacityRef.current,
      sceneSubjectCoordRef.current
    );
  };

  const { intro } = DRILLING_CONTENT;
  const isLandscapeCompact = layoutProfile === "compact_landscape";

  return (
    <section
      ref={sectionRef}
      style={{ height: config.timelineHeight }}
      className="relative bg-neutral-950 text-white selection:bg-red-600 selection:text-white"
      aria-label="Experiencia de perforación"
    >
      {/* Accessible skip link allowing screen reader and keyboard users to switch to standard text mode */}
      <button
        type="button"
        onClick={triggerFallback}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded focus:border focus:border-red-600 focus:bg-neutral-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
      >
        Cambiar a versión de lectura estática (accesible)
      </button>

      <ImmersiveViewport
        layoutConfig={layoutConfig}
        sceneRegionRef={sceneRegionRef}
        editorialRegionRef={editorialRegionRef}
        headerSlot={
          <div
            ref={heroHeaderRef}
            className="pointer-events-auto absolute inset-x-0 top-0 z-30"
          >
            <Navbar />
          </div>
        }
        sceneSlot={
          hasMounted && !isStatic ? (
            <DrillingScene
              progressRef={progressRef}
              engineeringProgressRef={engineeringProgressRef}
              servicesProgressRef={servicesProgressRef}
              aquiferProgressRef={aquiferProgressRef}
              projectedCoordsRef={projectedCoordsRef}
              sceneSubjectCoordRef={sceneSubjectCoordRef}
              onProjectionUpdate={handleProjectionUpdate}
              layoutProfile={layoutProfile}
              isCompact={isCompact}
              onWebGLError={triggerWebGLFallback}
            />
          ) : (
            <div className="h-full w-full bg-neutral-950" aria-hidden="true" />
          )
        }
        sceneOverlaySlot={
          <>
            {/* Subtle cool atmospheric accent inside scene region during Chapter 06 */}
            <div
              ref={aquiferAtmosphereRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_65%,rgba(48,75,85,0.65),transparent_60%)]"
            />

            {/* Chapter 04 desktop floating technical callouts (exact Canvas coordinate origin) */}
            <div
              ref={engineeringOverlayWrapRef}
              className="pointer-events-none absolute inset-0 z-20"
            >
              <EngineeringOverlay
                ref={overlayRef}
                enabled={layoutConfig.useDesktopCallouts}
              />
            </div>

            {/* Chapter 05 decorative technical SVG graphics aligned to projected 3D subject */}
            <ServicesVisualOverlay
              ref={servicesVisualOverlayRef}
              enabled={layoutConfig.allowSceneOverlays}
              isDesktopLayout={layoutConfig.isDesktopLayout}
            />

            {/* Chapter 06 discrete conceptual formation marker (desktop only) */}
            <AquiferVisualOverlay
              ref={aquiferVisualOverlayRef}
              enabled={layoutConfig.isDesktopLayout}
            />
          </>
        }
        editorialSlot={
          <>
            <div ref={heroRef} className="absolute inset-0 z-20">
              <Hero layoutProfile={layoutProfile} />
            </div>

            <div
              ref={introRef}
              className="pointer-events-none invisible absolute inset-0 z-10"
            >
              <ChapterEditorialLayout layoutProfile={layoutProfile}>
                <h2
                  className={
                    isLandscapeCompact
                      ? "text-2xl font-black leading-tight text-white"
                      : "text-2xl font-black leading-tight text-white sm:text-4xl md:text-5xl"
                  }
                >
                  {intro.headline}
                </h2>
                <p
                  ref={conclusionRef}
                  className={
                    isLandscapeCompact
                      ? "invisible mt-3 text-lg font-semibold text-red-500"
                      : "invisible mt-4 text-lg font-semibold text-red-500 sm:mt-6 sm:text-xl md:text-2xl"
                  }
                >
                  {intro.conclusion}
                </p>
              </ChapterEditorialLayout>
            </div>

            <div
              ref={subsurfaceRef}
              className="pointer-events-none invisible absolute inset-0 z-10"
            >
              <SubsurfaceChapter layoutProfile={layoutProfile} />
            </div>

            <div
              ref={engineeringRef}
              className="pointer-events-none invisible absolute inset-0 z-10"
            >
              <EngineeringChapter
                ref={engineeringChapterRef}
                layoutProfile={layoutProfile}
              />
            </div>

            <div
              ref={servicesRef}
              className="pointer-events-none invisible absolute inset-0 z-10"
            >
              <ServicesChapter
                ref={servicesChapterRef}
                layoutProfile={layoutProfile}
              />
            </div>

            <div
              ref={aquiferRef}
              className="pointer-events-none invisible absolute inset-0 z-10"
            >
              <AquiferChapter layoutProfile={layoutProfile} />
            </div>
          </>
        }
      />
    </section>
  );
}
