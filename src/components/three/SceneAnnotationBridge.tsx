"use client";

import { useRef, type RefObject, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BOREHOLE_X } from "@/lib/drillingMotion";
import {
  ENGINEERING_ANNOTATIONS,
  type ProjectedAnnotationsMap,
  type ProjectedPoint2D,
} from "@/lib/engineeringAnnotations";

/**
 * Conceptual 3D center of the tricone bit & wellbore subject during Chapter 05 (Servicios).
 * Reused inside the single projection loop so ServicesVisualOverlay aligns with the visible model.
 */
const SCENE_SUBJECT_ANCHOR = { x: BOREHOLE_X, y: -0.45, z: 0.0 } as const;

interface SceneAnnotationBridgeProps {
  engineeringProgressRef: RefObject<number>;
  servicesProgressRef?: RefObject<number>;
  projectedCoordsRef: MutableRefObject<ProjectedAnnotationsMap>;
  sceneSubjectCoordRef?: MutableRefObject<ProjectedPoint2D>;
  onProjectionUpdate?: () => void;
}

/**
 * Single bridge component mounted inside the persistent Three.js Canvas.
 * Projects conceptual 3D anchor positions (Engineering callouts + Services subject center)
 * into 2D Canvas local pixel coordinates without creating a second projection loop.
 */
export default function SceneAnnotationBridge({
  engineeringProgressRef,
  servicesProgressRef,
  projectedCoordsRef,
  sceneSubjectCoordRef,
  onProjectionUpdate,
}: SceneAnnotationBridgeProps) {
  const { camera, size } = useThree();
  const tempVec = useRef(new THREE.Vector3());
  const prevSize = useRef({ width: 0, height: 0 });

  useFrame(() => {
    if (!projectedCoordsRef.current) return;

    const engP = engineeringProgressRef.current ?? 0;
    const servP = servicesProgressRef?.current ?? 0;
    const sizeChanged =
      size.width !== prevSize.current.width ||
      size.height !== prevSize.current.height;

    if (sizeChanged) {
      prevSize.current.width = size.width;
      prevSize.current.height = size.height;
    }

    const needEngineering = engP > 0 && servP < 0.08;
    const needServicesSubject = servP > 0.05 && servP < 1.0;

    if (!needEngineering && !needServicesSubject && !sizeChanged) return;

    camera.updateMatrixWorld();

    let hasChanged = false;
    const targetMap = projectedCoordsRef.current;

    // 1. Engineering conceptual anchors
    if (needEngineering || sizeChanged) {
      for (let i = 0; i < ENGINEERING_ANNOTATIONS.length; i++) {
        const annotation = ENGINEERING_ANNOTATIONS[i];
        const anchor = annotation.anchor3D;

        tempVec.current.set(anchor.x, anchor.y, anchor.z);
        tempVec.current.project(camera);

        if (
          !Number.isFinite(tempVec.current.x) ||
          !Number.isFinite(tempVec.current.y) ||
          !Number.isFinite(tempVec.current.z)
        ) {
          if (targetMap[annotation.id]?.visible) {
            targetMap[annotation.id] = { x: 0, y: 0, visible: false };
            hasChanged = true;
          }
          continue;
        }

        const isInFront = tempVec.current.z > -1 && tempVec.current.z < 1;
        const isWithinBounds =
          tempVec.current.x >= -1.15 &&
          tempVec.current.x <= 1.15 &&
          tempVec.current.y >= -1.15 &&
          tempVec.current.y <= 1.15;

        const isVisible = isInFront && isWithinBounds;
        const screenX = ((tempVec.current.x + 1) / 2) * size.width;
        const screenY = ((1 - tempVec.current.y) / 2) * size.height;

        const current = targetMap[annotation.id];
        if (
          !current ||
          Math.abs(current.x - screenX) > 0.5 ||
          Math.abs(current.y - screenY) > 0.5 ||
          current.visible !== isVisible
        ) {
          targetMap[annotation.id] = {
            x: Math.round(screenX * 10) / 10,
            y: Math.round(screenY * 10) / 10,
            visible: isVisible,
          };
          hasChanged = true;
        }
      }
    }

    // 2. Services conceptual subject alignment point (reuses same Vector3 & frame)
    if (sceneSubjectCoordRef && (needServicesSubject || sizeChanged)) {
      tempVec.current.set(
        SCENE_SUBJECT_ANCHOR.x,
        SCENE_SUBJECT_ANCHOR.y,
        SCENE_SUBJECT_ANCHOR.z
      );
      tempVec.current.project(camera);

      if (
        Number.isFinite(tempVec.current.x) &&
        Number.isFinite(tempVec.current.y) &&
        Number.isFinite(tempVec.current.z)
      ) {
        const isInFront = tempVec.current.z > -1 && tempVec.current.z < 1;
        const isVisible =
          isInFront &&
          tempVec.current.x >= -1.0 &&
          tempVec.current.x <= 1.0 &&
          tempVec.current.y >= -1.0 &&
          tempVec.current.y <= 1.0;

        const sx = Math.round((((tempVec.current.x + 1) / 2) * size.width) * 10) / 10;
        const sy = Math.round((((1 - tempVec.current.y) / 2) * size.height) * 10) / 10;

        const prev = sceneSubjectCoordRef.current;
        if (
          Math.abs(prev.x - sx) > 0.5 ||
          Math.abs(prev.y - sy) > 0.5 ||
          prev.visible !== isVisible
        ) {
          sceneSubjectCoordRef.current = { x: sx, y: sy, visible: isVisible };
          hasChanged = true;
        }
      }
    }

    if (hasChanged && onProjectionUpdate) {
      onProjectionUpdate();
    }
  });

  return null;
}
