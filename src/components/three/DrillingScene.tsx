"use client";

import { useEffect, useRef, useState, Suspense, type RefObject, type MutableRefObject } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import TriconeBit from "./TriconeBit";
import Ground from "./Ground";
import SceneLighting from "./SceneLighting";
import SceneCamera from "./SceneCamera";
import SceneErrorBoundary from "./SceneErrorBoundary";
import SceneAnnotationBridge from "./SceneAnnotationBridge";
import type {
  ProjectedAnnotationsMap,
  ProjectedPoint2D,
} from "@/lib/engineeringAnnotations";
import type { LayoutProfile } from "@/lib/experienceLayout";

interface DrillingSceneProps {
  progressRef: RefObject<number>;
  engineeringProgressRef?: RefObject<number>;
  servicesProgressRef?: RefObject<number>;
  aquiferProgressRef?: RefObject<number>;
  projectedCoordsRef?: MutableRefObject<ProjectedAnnotationsMap>;
  sceneSubjectCoordRef?: MutableRefObject<ProjectedPoint2D>;
  onProjectionUpdate?: () => void;
  layoutProfile?: LayoutProfile;
  isCompact?: boolean;
  onWebGLError?: (error: Error) => void;
}

/**
 * Listens to unexpected WebGL context loss on the active canvas element.
 * Distinguishes intentional unmount from GPU driver/browser context drops.
 */
function WebGLContextWatcher({
  onWebGLError,
}: {
  onWebGLError?: (error: Error) => void;
}) {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;
    if (!canvas) return;

    let isDisposed = false;

    const handleContextLost = (event: Event) => {
      // Prevent browser default recovery cycle to safely trigger document-level static fallback
      event.preventDefault();
      if (!isDisposed) {
        console.warn("Unexpected WebGL context loss detected.");
        onWebGLError?.(new Error("WebGL context lost"));
      }
    };

    canvas.addEventListener("webglcontextlost", handleContextLost, false);

    return () => {
      isDisposed = true;
      canvas.removeEventListener("webglcontextlost", handleContextLost, false);
    };
  }, [gl, onWebGLError]);

  return null;
}

export default function DrillingScene({
  progressRef,
  engineeringProgressRef,
  servicesProgressRef,
  aquiferProgressRef,
  projectedCoordsRef,
  sceneSubjectCoordRef,
  onProjectionUpdate,
  layoutProfile = "desktop_wide",
  isCompact = false,
  onWebGLError,
}: DrillingSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDocumentVisible, setIsDocumentVisible] = useState(() =>
    typeof document !== "undefined" ? !document.hidden : true
  );
  const [isInViewport, setIsInViewport] = useState(true);

  useEffect(() => {
    const handleVisibility = () => {
      setIsDocumentVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  // Suspend R3F render loop when the sticky scene container scrolls completely offscreen
  // (e.g., while reading subsequent corporate sections), resuming smoothly without unmounting Canvas.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInViewport(entry.isIntersecting);
        }
      },
      {
        root: null,
        rootMargin: "120px 0px",
        threshold: 0,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isRenderActive = isDocumentVisible && isInViewport;

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-neutral-950"
      aria-hidden="true"
    >
      <SceneErrorBoundary onError={onWebGLError}>
        <Canvas
          frameloop={isRenderActive ? "always" : "never"}
          camera={{
            position: [4, 2.2, 6],
            fov: 38,
            near: 0.1,
            far: 1000,
          }}
          dpr={isCompact ? [1, 1.25] : [1, 1.75]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          shadows
        >
          <WebGLContextWatcher onWebGLError={onWebGLError} />
          <SceneLighting
            progressRef={progressRef}
            servicesProgressRef={servicesProgressRef}
            aquiferProgressRef={aquiferProgressRef}
            isCompact={isCompact}
          />
          <SceneCamera
            progressRef={progressRef}
            servicesProgressRef={servicesProgressRef}
            aquiferProgressRef={aquiferProgressRef}
            layoutProfile={layoutProfile}
            isCompact={isCompact}
          />
          {engineeringProgressRef && projectedCoordsRef && (
            <SceneAnnotationBridge
              engineeringProgressRef={engineeringProgressRef}
              servicesProgressRef={servicesProgressRef}
              projectedCoordsRef={projectedCoordsRef}
              sceneSubjectCoordRef={sceneSubjectCoordRef}
              onProjectionUpdate={onProjectionUpdate}
            />
          )}
          <Suspense fallback={null}>
            <Ground
              progressRef={progressRef}
              aquiferProgressRef={aquiferProgressRef}
            />
            <TriconeBit
              progressRef={progressRef}
              servicesProgressRef={servicesProgressRef}
              aquiferProgressRef={aquiferProgressRef}
            />
            {/* Local HDRI reflection environment */}
            <Environment files="/environments/studio.hdr" />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
