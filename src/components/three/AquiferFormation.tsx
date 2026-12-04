"use client";

import type { RefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getAquiferMotion } from "@/lib/aquiferMotion";
import {
  makeAquiferFormationGeometry,
  makeAquiferStriations,
} from "@/lib/aquiferGeometry";
import {
  createAquiferTextures,
  AQUIFER_MATERIAL_CONFIG,
} from "@/lib/aquiferMaterials";

interface AquiferFormationProps {
  aquiferProgressRef?: RefObject<number>;
}

/**
 * Lower conceptual porous aquifer formation mounted inside the shared Ground parent group.
 *
 * Resource Ownership:
 * - Procedurally generated BufferGeometries and CanvasTextures are component-owned and
 *   disposed explicitly on unmount.
 * - Declarative JSX materials (materialRef, lineMaterialRef) are owned by R3F reconciler.
 *
 * Visual & Technical Integrity:
 * - Solid mineral predominance; conceptual water presence is revealed progressively within
 *   irregular embedded pore pockets via deterministic emissive/roughness modulation.
 */
export default function AquiferFormation({
  aquiferProgressRef,
}: AquiferFormationProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const lineMaterialRef = useRef<THREE.LineBasicMaterial>(null);

  const geometry = useMemo(() => makeAquiferFormationGeometry(), []);
  const striations = useMemo(() => makeAquiferStriations(), []);
  const textures = useMemo(() => createAquiferTextures(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      striations.dispose();
      textures?.mineralAlbedoTexture.dispose();
      textures?.bumpTexture.dispose();
      textures?.waterPoreEmissiveTexture.dispose();
    };
  }, [geometry, striations, textures]);

  useFrame(() => {
    const motion = getAquiferMotion(aquiferProgressRef?.current ?? 0);
    const isVisible = motion.formationReveal > 0.001;

    if (groupRef.current) {
      groupRef.current.visible = isVisible;
    }

    if (!isVisible) return;

    if (materialRef.current) {
      materialRef.current.opacity = motion.formationReveal;
      materialRef.current.depthWrite = motion.formationReveal > 0.995;
      materialRef.current.emissiveIntensity =
        motion.waterReveal * AQUIFER_MATERIAL_CONFIG.waterEmissiveIntensity;
      materialRef.current.roughness = THREE.MathUtils.lerp(
        AQUIFER_MATERIAL_CONFIG.dryRoughness,
        AQUIFER_MATERIAL_CONFIG.wetRoughness,
        motion.waterReveal
      );
    }

    if (lineMaterialRef.current) {
      lineMaterialRef.current.opacity =
        motion.waterReveal * AQUIFER_MATERIAL_CONFIG.lineOpacityFactor;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          ref={materialRef}
          vertexColors
          map={textures?.mineralAlbedoTexture ?? undefined}
          bumpMap={textures?.bumpTexture ?? undefined}
          bumpScale={AQUIFER_MATERIAL_CONFIG.bumpScale}
          emissive={AQUIFER_MATERIAL_CONFIG.waterAccentColor}
          emissiveMap={textures?.waterPoreEmissiveTexture ?? undefined}
          emissiveIntensity={0}
          side={THREE.DoubleSide}
          roughness={AQUIFER_MATERIAL_CONFIG.dryRoughness}
          metalness={AQUIFER_MATERIAL_CONFIG.metalness}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
      <lineSegments geometry={striations}>
        <lineBasicMaterial
          ref={lineMaterialRef}
          color={AQUIFER_MATERIAL_CONFIG.lineColor}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}
