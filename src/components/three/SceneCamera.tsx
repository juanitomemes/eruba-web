"use client";

import type { RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { getDrillingMotion } from "@/lib/drillingMotion";
import { getServicesMotion } from "@/lib/servicesMotion";
import { getAquiferMotion } from "@/lib/aquiferMotion";
import {
  LAYOUT_PROFILE_CONFIGS,
  type LayoutProfile,
} from "@/lib/experienceLayout";

interface SceneCameraProps {
  progressRef: RefObject<number>;
  servicesProgressRef?: RefObject<number>;
  aquiferProgressRef?: RefObject<number>;
  layoutProfile?: LayoutProfile;
  isCompact?: boolean;
}

/**
 * Camera controller for the Drilling Experience:
 * - Desktop (`desktop_wide`, `desktop_constrained`): Preserves the exact approved desktop
 *   trajectory ([4, 2.2, 6] Hero, [3.35, 0.55, 9] Section) with left-hand text space.
 * - Compact Portrait (`compact_portrait`): Adapts directly to the dedicated upper scene
 *   region's real R3F aspect ratio (`size.width / size.height`), centering the bit and
 *   cutaway cleanly inside the dedicated visual stage without editorial overlap.
 * - Compact Landscape (`compact_landscape`): Centers the bit and cutaway inside the
 *   dedicated right-hand visual region based on actual Canvas aspect ratio.
 * - Zero heap allocations and zero React state updates per frame.
 */
export default function SceneCamera({
  progressRef,
  servicesProgressRef,
  aquiferProgressRef,
  layoutProfile,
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
    const resolvedProfile: LayoutProfile =
      layoutProfile ?? (isCompact ? "compact_portrait" : "desktop_wide");
    const layoutCfg = LAYOUT_PROFILE_CONFIGS[resolvedProfile];

    if (layoutCfg.isDesktopLayout) {
      // Desktop: Exact approved framing preserving left-hand text space and right-hand 3D stage
      heroPosition.current.set(4, 2.2, 6);
      heroFocus.current.set(0, 0, 0);

      sectionPosition.current.set(
        3.35,
        0.55 - 0.12 * subsurface,
        9 + 0.15 * subsurface
      );
      sectionFocus.current.set(0.65, -0.76 - 0.16 * subsurface, -0.4);
    } else if (resolvedProfile === "compact_portrait") {
      // Calibrated upper scene framing: stronger Hero bit prominence + balanced cutaway & aquifer visibility
      const heroComp = Math.min(1.22, Math.max(0.95, 1.12 / aspect));
      const sectionComp = Math.min(1.32, Math.max(1.0, 1.24 / aspect));

      heroPosition.current.set(2.6, 0.45, 5.15 * heroComp);
      heroFocus.current.set(2.6, -0.05, 0);

      sectionPosition.current.set(
        2.6,
        0.28 - 0.12 * subsurface,
        7.65 * sectionComp + 0.15 * subsurface
      );
      sectionFocus.current.set(2.6, -0.72 - 0.16 * subsurface, -0.35);
    } else {
      // Dedicated right-hand scene region in compact_landscape: center cleanly on BOREHOLE_X (2.6)
      const heroComp = Math.min(1.25, Math.max(0.96, 1.16 / aspect));
      const sectionComp = Math.min(1.36, Math.max(1.0, 1.32 / aspect));

      heroPosition.current.set(2.6, 0.45, 5.3 * heroComp);
      heroFocus.current.set(2.6, -0.05, 0);

      sectionPosition.current.set(
        2.6,
        0.3 - 0.1 * subsurface,
        7.8 * sectionComp + 0.15 * subsurface
      );
      sectionFocus.current.set(2.6, -0.68 - 0.15 * subsurface, -0.35);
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

    const motionScale = layoutCfg.cameraMotionScale;

    // Conservative, profile-scaled Services framing offsets (held in Chapter 06)
    const servicesProgress = servicesProgressRef?.current ?? 0;
    if (servicesProgress > 0.06 && motionScale > 0) {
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

    // Conservative, profile-scaled Aquifer framing offsets over final Services pose
    const aquiferProgress = aquiferProgressRef?.current ?? 0;
    if (aquiferProgress > 0.1 && motionScale > 0) {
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
