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

export interface MeasuredCardSize {
  readonly width: number;
  readonly height: number;
}

export type MeasuredCardDimensionsMap = Partial<
  Record<AnnotationId, MeasuredCardSize>
>;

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
 * - Consumes real ResizeObserver-measured card dimensions when available (falls back to defaults).
 * - Reserves actual left-hand editorial column bounds + safe viewport margins.
 * - Resolves BOTH within-column vertical collisions AND cross-column horizontal/AABB overlaps.
 * - Attaches connectors to the exact measured visual edges of each card.
 * - Preserves graceful fallback positioning when 3D anchors are offscreen.
 */
export function computeDesktopAnnotationLayout(
  projectedCoords: ProjectedAnnotationsMap,
  viewportWidth: number,
  viewportHeight: number,
  measuredCards?: MeasuredCardDimensionsMap,
  reservedLeftPx?: number
): Record<AnnotationId, DesktopCardLayout> {
  const getSize = (id: AnnotationId): MeasuredCardSize => {
    const m = measuredCards?.[id];
    return {
      width: m && m.width > 40 ? m.width : CARD_WIDTH,
      height: m && m.height > 40 ? m.height : CARD_HEIGHT,
    };
  };

  const sizes: Record<AnnotationId, MeasuredCardSize> = {
    planning: getSize("planning"),
    analysis: getSize("analysis"),
    control: getSize("control"),
    supervision: getSize("supervision"),
  };

  const safeEditorialBound =
    typeof reservedLeftPx === "number" && reservedLeftPx > 0
      ? Math.min(viewportWidth * 0.46, reservedLeftPx + 24)
      : Math.max(24, Math.min(540, viewportWidth * 0.41));

  const minX = Math.max(24, safeEditorialBound);
  const minY = 72;
  const maxRightEdge = Math.max(minX + CARD_WIDTH, viewportWidth - 24);
  const maxBottomEdge = Math.max(minY + CARD_HEIGHT, viewportHeight - 28);

  const clampCardX = (x: number, w: number) =>
    Math.min(Math.max(minX, maxRightEdge - w), Math.max(minX, x));
  const clampCardY = (y: number, h: number) =>
    Math.min(Math.max(minY, maxBottomEdge - h), Math.max(minY, y));

  // Default fallback slots if 3D anchors are offscreen
  const col2DefaultX = Math.max(
    minX,
    maxRightEdge - Math.max(sizes.control.width, sizes.supervision.width)
  );
  const fallbackSlots: Record<AnnotationId, { x: number; y: number }> = {
    planning: { x: minX + 12, y: minY + 24 },
    analysis: { x: minX + 12, y: minY + sizes.planning.height + 44 },
    control: { x: col2DefaultX, y: minY + 48 },
    supervision: { x: col2DefaultX, y: minY + sizes.control.height + 68 },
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
    const s = sizes[id];
    if (coords && coords.visible) {
      const placement = annotation.desktopPlacement;
      const targetX = coords.x + placement.xOffset;
      const targetY = coords.y + placement.yOffset;
      rawPositions[id] = {
        x: clampCardX(targetX, s.width),
        y: clampCardY(targetY, s.height),
        hasValidConnector: true,
      };
    } else {
      rawPositions[id] = {
        x: clampCardX(fallbackSlots[id].x, s.width),
        y: clampCardY(fallbackSlots[id].y, s.height),
        hasValidConnector: false,
      };
    }
  }

  // 1. Column 1 vertical separation (planning & analysis) using real measured heights
  const col1Gap = sizes.planning.height + 16;
  if (rawPositions.analysis.y < rawPositions.planning.y + col1Gap) {
    rawPositions.analysis.y = clampCardY(
      rawPositions.planning.y + col1Gap,
      sizes.analysis.height
    );
    if (rawPositions.analysis.y - rawPositions.planning.y < col1Gap) {
      rawPositions.planning.y = clampCardY(
        rawPositions.analysis.y - col1Gap,
        sizes.planning.height
      );
    }
  }

  // 2. Column 2 vertical separation (control & supervision) using real measured heights
  const col2Gap = sizes.control.height + 16;
  if (rawPositions.supervision.y < rawPositions.control.y + col2Gap) {
    rawPositions.supervision.y = clampCardY(
      rawPositions.control.y + col2Gap,
      sizes.supervision.height
    );
    if (rawPositions.supervision.y - rawPositions.control.y < col2Gap) {
      rawPositions.control.y = clampCardY(
        rawPositions.supervision.y - col2Gap,
        sizes.control.height
      );
    }
  }

  // 3. Cross-column collision resolution (important on constrained 1024x768-1280x720 desktop)
  const col1RightEdge = Math.max(
    rawPositions.planning.x + sizes.planning.width,
    rawPositions.analysis.x + sizes.analysis.width
  );
  const col2LeftEdge = Math.min(rawPositions.control.x, rawPositions.supervision.x);
  const minHorizGap = 16;

  if (col2LeftEdge < col1RightEdge + minHorizGap) {
    const desiredCol2X = col1RightEdge + minHorizGap;
    const maxCol2X = Math.max(
      minX,
      maxRightEdge - Math.max(sizes.control.width, sizes.supervision.width)
    );

    if (desiredCol2X <= maxCol2X) {
      // Enough room to shift Column 2 cleanly to the right
      rawPositions.control.x = clampCardX(
        Math.max(rawPositions.control.x, desiredCol2X),
        sizes.control.width
      );
      rawPositions.supervision.x = clampCardX(
        Math.max(rawPositions.supervision.x, desiredCol2X),
        sizes.supervision.width
      );
    } else {
      // Constrained desktop width: push Column 1 left to minX and Column 2 right to maxCol2X
      rawPositions.planning.x = minX;
      rawPositions.analysis.x = minX;
      rawPositions.control.x = maxCol2X;
      rawPositions.supervision.x = maxCol2X;

      // If columns STILL horizontally overlap (extremely narrow desktop), stagger vertically
      const updatedCol1Right =
        minX + Math.max(sizes.planning.width, sizes.analysis.width);
      if (maxCol2X < updatedCol1Right + 10) {
        const stackStartY =
          rawPositions.analysis.y + sizes.analysis.height + 12;
        rawPositions.control.y = clampCardY(stackStartY, sizes.control.height);
        rawPositions.supervision.y = clampCardY(
          rawPositions.control.y + sizes.control.height + 12,
          sizes.supervision.height
        );
      }
    }
  }

  const result: Record<AnnotationId, DesktopCardLayout> = {} as Record<
    AnnotationId,
    DesktopCardLayout
  >;

  for (const annotation of ENGINEERING_ANNOTATIONS) {
    const id = annotation.id;
    const pos = rawPositions[id];
    const s = sizes[id];
    const coords = projectedCoords[id];

    // Attach connector to the outer edge facing the 3D anchor so lines never cross card text
    let attachX = pos.x;
    let hasValidConnector = pos.hasValidConnector;
    if (coords && coords.visible && hasValidConnector) {
      const cardCenterX = pos.x + s.width * 0.5;
      if (coords.x >= pos.x && coords.x <= pos.x + s.width && coords.y >= pos.y && coords.y <= pos.y + s.height) {
        // Anchor lies inside card bounds; hide invalid connector while keeping HTML card readable
        hasValidConnector = false;
      } else {
        attachX = coords.x < cardCenterX ? pos.x : pos.x + s.width;
      }
    }
    const attachY = pos.y + Math.round(s.height * 0.34);

    result[id] = {
      cardX: Math.round(pos.x),
      cardY: Math.round(pos.y),
      attachX: Math.round(attachX),
      attachY: Math.round(attachY),
      hasValidConnector,
    };
  }

  return result;
}
