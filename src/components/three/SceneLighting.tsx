"use client";

import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { getDrillingMotion } from "@/lib/drillingMotion";
import { getServicesMotion } from "@/lib/servicesMotion";
import { getAquiferMotion } from "@/lib/aquiferMotion";

const BASE_LIGHT_COLOR = new THREE.Color("#ffffff");
const AQUIFER_FILL_COLOR = new THREE.Color("#d0e5ee");
const AQUIFER_GRAZING_COLOR = new THREE.Color("#c4e0ec");

interface SceneLightingProps {
  progressRef: RefObject<number>;
  servicesProgressRef?: RefObject<number>;
  aquiferProgressRef?: RefObject<number>;
  isCompact?: boolean;
}

/**
 * Dynamic lighting system for the Drilling Experience:
 * - Hero Stage: Preserves the approved corporate metallic reflection profile.
 * - Subsurface Stage: Shifts gradually to directional, grazing illumination that accentuates
 *   the mineral relief and cavity depth while eliminating flat, washed-out shadows.
 * - Services Stage: Applies restrained intensity modifiers to subtly emphasize each service state.
 * - Aquifer Stage: Introduces a subtle cooler atmospheric tint on fill and grazing lights while
 *   always resetting colors from BASE_LIGHT_COLOR to prevent accumulated color drift on reverse scroll.
 */
export default function SceneLighting({
  progressRef,
  servicesProgressRef,
  aquiferProgressRef,
  isCompact = false,
}: SceneLightingProps) {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const spotLightRef = useRef<THREE.SpotLight>(null);
  const grazingLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame(() => {
    const motion = getDrillingMotion(progressRef.current);
    const blend = motion.lightingBlend;
    const { lightingModifiers } = getServicesMotion(
      servicesProgressRef?.current ?? 0
    );
    const aquiferMotion = getAquiferMotion(aquiferProgressRef?.current ?? 0);
    const aqLight = aquiferMotion.lightingModifiers;
    const atmo = aquiferMotion.atmosphereBlend;

    // Ambient light: 0.8 (Hero) -> 0.46 (Subsurface)
    if (ambientRef.current) {
      ambientRef.current.intensity =
        THREE.MathUtils.lerp(0.8, 0.46, blend) *
        lightingModifiers.ambient *
        aqLight.ambient;
    }

    // Key directional light: 5.0 (Hero) -> 4.2 (Subsurface)
    if (keyLightRef.current) {
      keyLightRef.current.intensity =
        THREE.MathUtils.lerp(5.0, 4.2, blend) *
        lightingModifiers.key *
        aqLight.key;
    }

    // Fill directional light: 1.7 (Hero) -> 1.35 (Subsurface) + deterministic cool aquifer tint
    if (fillLightRef.current) {
      fillLightRef.current.intensity =
        THREE.MathUtils.lerp(1.7, 1.35, blend) *
        lightingModifiers.fill *
        aqLight.fill;
      fillLightRef.current.color
        .copy(BASE_LIGHT_COLOR)
        .lerp(AQUIFER_FILL_COLOR, atmo);
    }

    // Main Spot light: 8.0 (Hero) -> 5.5 (Subsurface)
    if (spotLightRef.current) {
      spotLightRef.current.intensity =
        THREE.MathUtils.lerp(8.0, 5.5, blend) *
        lightingModifiers.spot *
        aqLight.spot;
    }

    // Raking / Grazing directional light: 0.0 (Hero) -> 2.4 (Subsurface) + cool relief tint
    if (grazingLightRef.current) {
      grazingLightRef.current.intensity =
        THREE.MathUtils.lerp(0.0, 2.4, blend) *
        lightingModifiers.grazing *
        aqLight.grazing;
      grazingLightRef.current.color
        .copy(BASE_LIGHT_COLOR)
        .lerp(AQUIFER_GRAZING_COLOR, atmo);
    }
  });

  const shadowMapResolution = isCompact ? 512 : 1024;

  return (
    <>
      {/* Base ambient illumination */}
      <ambientLight ref={ambientRef} intensity={0.8} />

      {/* Primary Key light with soft shadow mapping */}
      <directionalLight
        ref={keyLightRef}
        position={[5, 6, 5]}
        intensity={5}
        castShadow
        shadow-bias={-0.0004}
        shadow-mapSize={[shadowMapResolution, shadowMapResolution]}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />

      {/* Fill directional light from left */}
      <directionalLight
        ref={fillLightRef}
        position={[-3, 1, 4]}
        intensity={1.7}
      />

      {/* Hero spot light focused on the bit */}
      <spotLight
        ref={spotLightRef}
        position={[4, 5, 6]}
        intensity={8}
        angle={0.5}
        penumbra={0.7}
      />

      {/* Subtle grazing directional light for subterranean mineral tactile relief */}
      <directionalLight
        ref={grazingLightRef}
        position={[5.5, 2.0, 3.2]}
        intensity={0}
      />
    </>
  );
}
