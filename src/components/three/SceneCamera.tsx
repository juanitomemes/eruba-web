"use client";

import type { RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { getDrillingMotion } from "@/lib/drillingMotion";
import { getServicesMotion } from "@/lib/servicesMotion";
import { getAquiferMotion } from "@/lib/aquiferMotion";

interface SceneCameraProps {
  progressRef: RefObject<number>;
  servicesProgressRef?: RefObject<number>;
  aquiferProgressRef?: RefObject<number>;
  isCompact?: boolean;
}

/**
 * Camera controller for the Drilling Experience:
 * - Desktop: Exact approved camera positions ([4, 2.2, 6] Hero, [3.35, 0.55, 9] Section).
 * - Compact / Mobile Portrait: Frames 3D model in upper visual field so bottom text doesn't overlap.
 * - Compact Landscape: Adapts vertical scale so model remains visible without clipping in short viewports.
 * - Services Stage: Applies bounded, profile-scaled offsets over the frozen subsurface endpoint.
 * - Aquifer Stage: Extends from the final Services pose to reveal the lower conceptual mineral formation.
 * - Architecture: Encapsulates all mutable vectors inside component-owned refs.
 */
export default function SceneCamera({
  progressRef,
  servicesProgressRef,
  aquiferProgressRef,
  isCompact = false,
}: SceneCameraProps) {
  const { camera, size } = useThree();

  const heroPosition = useRef(new THREE.Vector3());
  const heroFocus = useRef(new THREE.Vector3());
  const sectionPosition = useRef(new THREE.Vector3());
  const sectionFocus = useRef(new THREE.Vector3());

  const currentPosition = useRef(new THREE.Vector3());
  const currentFocus = useRef(new THREE.Vector3());

  useFrame(() => {
    const motion = getDrillingMotion(progressRef.current);
    const blend = motion.cameraBlend;
    const subsurface = motion.subsurface;

    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 1.0;
    const useCompactFraming = isCompact || isPortrait;

    if (!useCompactFraming) {
      // Desktop: Exact approved framing preserving left-hand text space and right-hand 3D stage
      heroPosition.current.set(4, 2.2, 6);
      heroFocus.current.set(0, 0, 0);

      sectionPosition.current.set(
        3.35,
        0.55 - 0.12 * subsurface,
        9 + 0.15 * subsurface
      );
      sectionFocus.current.set(0.65, -0.76 - 0.16 * subsurface, -0.4);
    } else if (isPortrait) {
      // Compact/Mobile Portrait: Narrow vertical viewports
      // Place the 3D object in the upper half of the screen
      const zoomFactor = Math.min(1.45, Math.max(1.0, 0.92 / aspect));

      heroPosition.current.set(2.6, 2.1, 6.8 * zoomFactor);
      heroFocus.current.set(2.0, 0.25, 0);

      sectionPosition.current.set(
        2.6,
        0.65 - 0.14 * subsurface,
        8.8 * zoomFactor + 0.15 * subsurface
      );
      sectionFocus.current.set(1.9, -0.65 - 0.18 * subsurface, -0.4);
    } else {
      // Compact Landscape (e.g. mobile rotated 844x390, small landscape tablets)
      // Height is constrained; pull back slightly and frame cleanly without clipping
      const heightFactor = Math.min(
        1.35,
        Math.max(1.0, 520 / Math.max(size.height, 300))
      );

      heroPosition.current.set(3.8, 1.8, 6.5 * heightFactor);
      heroFocus.current.set(1.2, 0.1, 0);

      sectionPosition.current.set(
        3.1,
        0.5 - 0.1 * subsurface,
        8.5 * heightFactor + 0.15 * subsurface
      );
      sectionFocus.current.set(1.0, -0.7 - 0.15 * subsurface, -0.4);
    }

    currentPosition.current.lerpVectors(
      heroPosition.current,
      sectionPosition.current,
      blend
    );
    currentFocus.current.lerpVectors(
      heroFocus.current,
      sectionFocus.current,
      blend
    );

    // Apply conservative, profile-scaled service framing offsets strictly during Chapter 05 & held in Chapter 06
    const motionScale = useCompactFraming ? 0.5 : 1.0;
    const servicesProgress = servicesProgressRef?.current ?? 0;
    if (servicesProgress > 0.06) {
      const servicesMotion = getServicesMotion(servicesProgress);

      currentPosition.current.x +=
        servicesMotion.cameraPositionOffset.x * motionScale;
      currentPosition.current.y +=
        servicesMotion.cameraPositionOffset.y * motionScale;
      currentPosition.current.z +=
        servicesMotion.cameraPositionOffset.z * motionScale;

      currentFocus.current.x +=
        servicesMotion.cameraFocusOffset.x * motionScale;
      currentFocus.current.y +=
        servicesMotion.cameraFocusOffset.y * motionScale;
      currentFocus.current.z +=
        servicesMotion.cameraFocusOffset.z * motionScale;
    }

    // Apply conservative, profile-scaled aquifer offsets on top of the final Services pose
    const aquiferProgress = aquiferProgressRef?.current ?? 0;
    if (aquiferProgress > 0.1) {
      const aquiferMotion = getAquiferMotion(aquiferProgress);

      currentPosition.current.x +=
        aquiferMotion.cameraPositionOffset.x * motionScale;
      currentPosition.current.y +=
        aquiferMotion.cameraPositionOffset.y * motionScale;
      currentPosition.current.z +=
        aquiferMotion.cameraPositionOffset.z * motionScale;

      currentFocus.current.x +=
        aquiferMotion.cameraFocusOffset.x * motionScale;
      currentFocus.current.y +=
        aquiferMotion.cameraFocusOffset.y * motionScale;
      currentFocus.current.z +=
        aquiferMotion.cameraFocusOffset.z * motionScale;
    }

    camera.position.copy(currentPosition.current);
    camera.lookAt(currentFocus.current);
  });

  return null;
}
