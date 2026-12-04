import { DRILLING_CONTENT, type EditorialPillar } from "@/lib/drillingContent";
import { ANNOTATION_REVEAL_RANGES, interval } from "@/lib/drillingTimeline";

export type AnnotationId = "planning" | "analysis" | "control" | "supervision";

export const ANNOTATION_IDS: readonly AnnotationId[] = [
  "planning",
  "analysis",
  "control",
  "supervision",
] as const;

export const CARD_WIDTH = 230;
export const CARD_HEIGHT = 100;
export const CARD_ATTACH_Y_OFFSET = 28;

export interface AnnotationAnchor3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /**
   * Conceptual reference to the scene element.
   * NOTE: Conceptual visual association, not physical hardware sensors or drilling instruments.
   */
  readonly visualReference: string;
}

export interface AnnotationPlacement {
  /** Offset in px from the 2D projected anchor point */
  readonly xOffset: number;
  readonly yOffset: number;
  /** Alignment of text card relative to connector line endpoint */
  readonly align: "left" | "right";
  /** Optional vertical anchor alignment */
  readonly verticalAlign?: "top" | "center" | "bottom";
}

export interface AnnotationConfig {
  readonly id: AnnotationId;
  readonly number: string;
  readonly title: string;
  readonly description: string;
  readonly anchor3D: AnnotationAnchor3D;
  readonly revealRange: readonly [number, number];
  readonly desktopPlacement: AnnotationPlacement;
}

export interface ProjectedPoint2D {
  x: number;
  y: number;
  visible: boolean;
}

export type ProjectedAnnotationsMap = Record<AnnotationId, ProjectedPoint2D>;

export interface DesktopCardLayout {
  cardX: number;
  cardY: number;
  attachX: number;
  attachY: number;
  hasValidConnector: boolean;
}

const findPillar = (id: AnnotationId): EditorialPillar => {
  const pillar = DRILLING_CONTENT.engineering.pillars.find((p) => p.id === id);
  if (!pillar) {
    throw new Error(`Pillar ${id} not found in DRILLING_CONTENT.engineering.pillars`);
  }
  return pillar;
};

/**
 * Technical annotations configuration for Chapter 04 (Ingeniería aplicada).
 * Connects shared editorial concepts to conceptual 3D scene visual zones.
 */
export const ENGINEERING_ANNOTATIONS: readonly AnnotationConfig[] = [
  {
    id: "planning",
    number: "01",
    title: findPillar("planning").title,
    description: findPillar("planning").description,
    anchor3D: {
      x: 2.6,
      y: 0.35,
      z: 0.0,
      visualReference:
        "Collar superior de la sarta / Criterios de diseño y planeación",
    },
    revealRange: [
      ANNOTATION_REVEAL_RANGES.planning.start,
      ANNOTATION_REVEAL_RANGES.planning.end,
    ],
    desktopPlacement: {
      xOffset: -270,
      yOffset: -45,
      align: "right",
      verticalAlign: "center",
    },
  },
  {
    id: "analysis",
    number: "02",
    title: findPillar("analysis").title,
    description: findPillar("analysis").description,
    anchor3D: {
      x: 1.45,
      y: -0.15,
      z: 0.45,
      visualReference:
        "Frente estratigráfico / Análisis de condiciones litológicas",
    },
    revealRange: [
      ANNOTATION_REVEAL_RANGES.analysis.start,
      ANNOTATION_REVEAL_RANGES.analysis.end,
    ],
    desktopPlacement: {
      xOffset: -280,
      yOffset: 30,
      align: "right",
      verticalAlign: "center",
    },
  },
  {
    id: "control",
    number: "03",
    title: findPillar("control").title,
    description: findPillar("control").description,
    anchor3D: {
      x: 2.85,
      y: -0.55,
      z: -0.15,
      visualReference:
        "Estructura de conos cortadores / Control de parámetros de perforación",
    },
    revealRange: [
      ANNOTATION_REVEAL_RANGES.control.start,
      ANNOTATION_REVEAL_RANGES.control.end,
    ],
    desktopPlacement: {
      xOffset: 120,
      yOffset: -30,
      align: "left",
      verticalAlign: "center",
    },
  },
  {
    id: "supervision",
    number: "04",
    title: findPillar("supervision").title,
    description: findPillar("supervision").description,
    anchor3D: {
      x: 1.75,
      y: -1.05,
      z: 0.35,
      visualReference:
        "Profundidad de avance / Supervisión técnica de la ejecución",
    },
    revealRange: [
      ANNOTATION_REVEAL_RANGES.supervision.start,
      ANNOTATION_REVEAL_RANGES.supervision.end,
    ],
    desktopPlacement: {
      xOffset: 130,
      yOffset: 45,
      align: "left",
      verticalAlign: "center",
    },
  },
] as const;

/**
 * Computes reveal opacity for a specific annotation based on local engineering progress.
 */
export function getAnnotationOpacity(
  annotationId: AnnotationId,
  engineeringProgress: number
): number {
  const config = ENGINEERING_ANNOTATIONS.find((a) => a.id === annotationId);
  if (!config) return 0;
  return interval(
    engineeringProgress,
    config.revealRange[0],
    config.revealRange[1]
  );
}

/**
 * Creates default empty coordinates map for SSR or pre-mount initial states.
 */
export function createDefaultProjectedMap(): ProjectedAnnotationsMap {
  return {
    planning: { x: 0, y: 0, visible: false },
    analysis: { x: 0, y: 0, visible: false },
    control: { x: 0, y: 0, visible: false },
    supervision: { x: 0, y: 0, visible: false },
  };
}

/**
 * Computes deterministic, collision-free, viewport-clamped positions for desktop callouts.
 * - Prevents cards from overflowing viewport edges.
 * - Prevents cards from overlapping the left-hand narrative text.
 * - Enforces minimum vertical separation between cards in the same column (planning vs analysis, control vs supervision).
 * - Determines exact connector attachment coordinates at card edges.
 * - Provides graceful fallback positioning if 3D anchors are offscreen.
 */
export function computeDesktopAnnotationLayout(
  projectedCoords: ProjectedAnnotationsMap,
  viewportWidth: number,
  viewportHeight: number
): Record<AnnotationId, DesktopCardLayout> {
  const minX = Math.max(24, Math.min(560, viewportWidth * 0.42));
  const maxX = Math.max(minX + CARD_WIDTH, viewportWidth - CARD_WIDTH - 24);
  const minY = 64;
  const maxY = Math.max(minY + CARD_HEIGHT, viewportHeight - CARD_HEIGHT - 32);

  // Default fallback slots if 3D anchors are offscreen
  const fallbackSlots: Record<AnnotationId, { x: number; y: number }> = {
    planning: { x: minX + 20, y: minY + 30 },
    analysis: { x: minX + 20, y: minY + CARD_HEIGHT + 50 },
    control: { x: maxX - 20, y: minY + 60 },
    supervision: { x: maxX - 20, y: minY + CARD_HEIGHT + 80 },
  };

  const rawPositions: Record<
    AnnotationId,
    { x: number; y: number; hasValidConnector: boolean }
  > = {
    planning: { x: 0, y: 0, hasValidConnector: false },
    analysis: { x: 0, y: 0, hasValidConnector: false },
    control: { x: 0, y: 0, hasValidConnector: false },
    supervision: { x: 0, y: 0, hasValidConnector: false },
  };

  for (const annotation of ENGINEERING_ANNOTATIONS) {
    const id = annotation.id;
    const coords = projectedCoords[id];
    if (coords && coords.visible) {
      const placement = annotation.desktopPlacement;
      const targetX = coords.x + placement.xOffset;
      const targetY = coords.y + placement.yOffset;
      rawPositions[id] = {
        x: Math.min(maxX, Math.max(minX, targetX)),
        y: Math.min(maxY, Math.max(minY, targetY)),
        hasValidConnector: true,
      };
    } else {
      rawPositions[id] = {
        x: fallbackSlots[id].x,
        y: fallbackSlots[id].y,
        hasValidConnector: false,
      };
    }
  }

  // Column 1 vertical separation: planning & analysis
  const col1MinGap = CARD_HEIGHT + 16;
  if (rawPositions.analysis.y < rawPositions.planning.y + col1MinGap) {
    rawPositions.analysis.y = Math.min(
      maxY,
      rawPositions.planning.y + col1MinGap
    );
    if (rawPositions.analysis.y >= maxY) {
      rawPositions.planning.y = Math.max(
        minY,
        rawPositions.analysis.y - col1MinGap
      );
    }
  }

  // Column 2 vertical separation: control & supervision
  const col2MinGap = CARD_HEIGHT + 16;
  if (rawPositions.supervision.y < rawPositions.control.y + col2MinGap) {
    rawPositions.supervision.y = Math.min(
      maxY,
      rawPositions.control.y + col2MinGap
    );
    if (rawPositions.supervision.y >= maxY) {
      rawPositions.control.y = Math.max(
        minY,
        rawPositions.supervision.y - col2MinGap
      );
    }
  }

  const result: Record<AnnotationId, DesktopCardLayout> = {} as Record<
    AnnotationId,
    DesktopCardLayout
  >;

  for (const annotation of ENGINEERING_ANNOTATIONS) {
    const id = annotation.id;
    const pos = rawPositions[id];
    const coords = projectedCoords[id];

    // Determine connector attachment point at card edge
    let attachX: number;
    if (coords && coords.visible) {
      attachX = pos.x > coords.x ? pos.x : pos.x + CARD_WIDTH;
    } else {
      attachX = pos.x;
    }
    const attachY = pos.y + CARD_ATTACH_Y_OFFSET;

    result[id] = {
      cardX: Math.round(pos.x),
      cardY: Math.round(pos.y),
      attachX: Math.round(attachX),
      attachY: Math.round(attachY),
      hasValidConnector: pos.hasValidConnector,
    };
  }

  return result;
}
