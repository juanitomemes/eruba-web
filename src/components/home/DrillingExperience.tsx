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
  const aquiferProgressRef = useRef(0);
  const projectedCoordsRef = useRef<ProjectedAnnotationsMap>(
    createDefaultProjectedMap()
  );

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
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const updateFnRef = useRef<((globalProgress: number) => void) | null>(null);

  useEffect(() => {
    profileRef.current = profile;
    layoutConfigRef.current = layoutConfig;
  }, [profile, layoutConfig]);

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
    const servicesFocusOut = handleFocusOut("services", services);
    const aquiferFocusOut = handleFocusOut("aquifer", aquifer);

    heroHeader.addEventListener("focusout", heroHeaderFocusOut);
    hero.addEventListener("focusout", heroFocusOut);
    intro.addEventListener("focusout", introFocusOut);
    subsurface.addEventListener("focusout", subsurfaceFocusOut);
    engineering.addEventListener("focusout", engineeringFocusOut);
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

      // Engineering desktop callouts & compact sequential pillars
      overlayRef.current?.update(
        engineeringProgress,
        projectedCoordsRef.current,
        visibility.engineeringOpacity
      );
      engineeringChapterRef.current?.updateCompactPillars(
        engineeringProgress,
        visibility.engineeringOpacity
      );

      // Services sequential card & decorative SVG overlay
      servicesChapterRef.current?.update(servicesProgress);
      servicesVisualOverlayRef.current?.update(
        servicesProgress,
        visibility.servicesOpacity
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
      services.removeEventListener("focusout", servicesFocusOut);
      aquifer.removeEventListener("focusout", aquiferFocusOut);
    };
  }, [isStatic]);

  // Refresh ScrollTrigger cleanly when layoutProfile or timelineHeight changes without resetting progress
  useEffect(() => {
    if (isStatic || !triggerRef.current) return;
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (triggerRef.current && updateFnRef.current) {
        updateFnRef.current(triggerRef.current.progress);
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isStatic, layoutProfile, config.timelineHeight]);

  // Overflow safety observer for compact profiles (e.g. 200% browser zoom or large OS text scale)
  useEffect(() => {
    if (isStatic || layoutConfig.isDesktopLayout) return;
    const editorialEl = editorialRegionRef.current;
    if (!editorialEl) return;

    const checkEditorialOverflow = () => {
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
        // Measure inner content height against available editorial region height
        const contentBlock = ch.firstElementChild as HTMLElement | null;
        if (
          contentBlock &&
          contentBlock.scrollHeight > availableHeight + 24
        ) {
          triggerOverflowFallback();
          return;
        }
      }
    };

    const rafId = window.requestAnimationFrame(checkEditorialOverflow);

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(checkEditorialOverflow);
      observer.observe(editorialEl);
      return () => {
        window.cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    }

    window.addEventListener("resize", checkEditorialOverflow, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", checkEditorialOverflow);
    };
  }, [
    isStatic,
    layoutProfile,
    layoutConfig.isDesktopLayout,
    triggerOverflowFallback,
  ]);

  // Clean accessible document fallback (reduced motion, WebGL unavailable, manual, or layout constraints)
  if (isStatic) {
    return <StaticDrillingExperience autoFocusHeading={manualFallback} />;
  }

  const handleProjectionUpdate = () => {
    overlayRef.current?.update(
      engineeringProgressRef.current,
      projectedCoordsRef.current,
      engineeringOpacityRef.current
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

            {/* Chapter 05 decorative technical SVG graphics bounded strictly to scene region */}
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
