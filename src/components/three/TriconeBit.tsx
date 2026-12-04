"use client";

import type { RefObject } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getDrillingMotion } from "@/lib/drillingMotion";
import { getServicesMotion } from "@/lib/servicesMotion";
import { getAquiferMotion } from "@/lib/aquiferMotion";

interface TriconeBitProps {
  progressRef: RefObject<number>;
  servicesProgressRef?: RefObject<number>;
  aquiferProgressRef?: RefObject<number>;
}

export default function TriconeBit({
  progressRef,
  servicesProgressRef,
  aquiferProgressRef,
}: TriconeBitProps) {
  const { scene } = useGLTF("/models/tricone-bit.optimized.glb");
  const groupRef = useRef<THREE.Group>(null);
  const ambientAngleRef = useRef(0);

  const { normalizedScene, steelMaterial } = useMemo(() => {
    const model = scene.clone(true);
    const steel = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#55585b"),
      metalness: 0.82,
      roughness: 0.32,
    });

    model.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.material = steel;
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDimension = Math.max(size.x, size.y, size.z);
    const scale = maxDimension > 0 ? 3 / maxDimension : 1;
    model.scale.setScalar(scale);
    model.position.copy(center).multiplyScalar(-scale);
    return { normalizedScene: model, steelMaterial: steel };
  }, [scene]);

  useEffect(() => {
    return () => {
      // Safely dispose component-owned material without affecting loader-cached geometries
      steelMaterial.dispose();
    };
  }, [steelMaterial]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const progress = progressRef.current;
    const motion = getDrillingMotion(progress);
    const servicesMotion = getServicesMotion(
      servicesProgressRef?.current ?? 0
    );
    const aquiferMotion = getAquiferMotion(aquiferProgressRef?.current ?? 0);

    if (progress < 0.22) {
      ambientAngleRef.current += Math.min(delta, 0.05) * 0.08;
    }
    group.rotation.y =
      ambientAngleRef.current +
      motion.scrollRotation +
      servicesMotion.bitRotationOffset +
      aquiferMotion.bitRotationOffset;
    group.position.y = motion.bitY + aquiferMotion.bitOffset;
  });

  return (
    <group ref={groupRef} position={[2.6, 0, 0]} scale={0.94}>
      {/* The CAD import points upward; flip the centered geometry so the cones face down. */}
      <group rotation={[0, 0, Math.PI]}>
        <primitive object={normalizedScene} />
      </group>
    </group>
  );
}
