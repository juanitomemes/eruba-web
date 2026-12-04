import * as THREE from "three";
import { BOREHOLE_X, SURFACE_Y } from "@/lib/drillingMotion";
import {
  LEFT_END,
  RIGHT_END,
  FRONT_Z,
  BACK_Z,
  SHAFT_RADIUS,
  WALL_DEPTH,
  LAYER_HEIGHT,
  LAYER_COLORS,
  type GeometryMetrics,
} from "@/lib/groundGeometry";

/**
 * Procedural lower mineral extension representing a conceptual porous aquifer formation.
 *
 * Coordinate System & Seam Continuity:
 * - Derives exact top join boundary (AQUIFER_TOP_Y = -5.06) directly from existing
 *   groundGeometry.ts constants so it mounts inside the shared Ground parent group
 *   with zero seam gap, zero overlap (no z-fighting), and identical cavity proportions.
 * - Conceptual representation only; scene units do not represent real geological depths,
 *   borehole diameters, or project-specific stratigraphy.
 */
export const AQUIFER_TOP_Y = SURFACE_Y - LAYER_COLORS.length * LAYER_HEIGHT;
export const AQUIFER_HEIGHT = 2.15;
export const AQUIFER_BOTTOM_Y = AQUIFER_TOP_Y - AQUIFER_HEIGHT;

export const AQUIFER_SEAM_COLOR = LAYER_COLORS[LAYER_COLORS.length - 1]; // "#333d3e"
export const AQUIFER_MINERAL_COLOR = "#304b55";
export const AQUIFER_DEEP_COLOR = "#243942";

type Point = [number, number, number];
type UV = [number, number];

function getMineralColorAtV(vFromTop: number): THREE.Color {
  const seam = new THREE.Color(AQUIFER_SEAM_COLOR);
  const mineral = new THREE.Color(AQUIFER_MINERAL_COLOR);
  const deep = new THREE.Color(AQUIFER_DEEP_COLOR);

  // Smoothly transition from Layer 3 mineral tone (#333d3e) into aquifer mineral (#304b55)
  if (vFromTop < 0.24) {
    const t = vFromTop / 0.24;
    return seam.lerp(mineral, t * t * (3 - 2 * t));
  }
  const tDeep = (vFromTop - 0.24) / 0.76;
  return mineral.lerp(deep, tDeep * 0.65);
}

/**
 * Generates the lower conceptual aquifer formation BufferGeometry matching the exact
 * cross-section, front banks, curved borehole wall, and lateral returns of Ground.
 */
export function makeAquiferFormationGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];

  const totalWidth = RIGHT_END - LEFT_END;
  const verticalBands = 6;
  const bankSegments = 24;
  const shaftArcSteps = 40;

  function addVertex(p: Point, c: THREE.Color, uv: UV) {
    positions.push(p[0], p[1], p[2]);
    colors.push(c.r, c.g, c.b);
    uvs.push(uv[0], uv[1]);
  }

  function addQuad(
    p0: Point,
    p1: Point,
    p2: Point,
    p3: Point,
    cTop: THREE.Color,
    cBot: THREE.Color,
    uv0: UV,
    uv1: UV,
    uv2: UV,
    uv3: UV
  ) {
    // Triangle 1: p0 (top), p1 (bot), p2 (bot)
    addVertex(p0, cTop, uv0);
    addVertex(p1, cBot, uv1);
    addVertex(p2, cBot, uv2);

    // Triangle 2: p0 (top), p2 (bot), p3 (top)
    addVertex(p0, cTop, uv0);
    addVertex(p2, cBot, uv2);
    addVertex(p3, cTop, uv3);
  }

  // 1. Front cut banks (left and right of the borehole cavity)
  function buildFrontBank(xStart: number, xEnd: number) {
    for (let band = 0; band < verticalBands; band++) {
      const fTop = band / verticalBands;
      const fBot = (band + 1) / verticalBands;
      const yTop = THREE.MathUtils.lerp(AQUIFER_TOP_Y, AQUIFER_BOTTOM_Y, fTop);
      const yBot = THREE.MathUtils.lerp(AQUIFER_TOP_Y, AQUIFER_BOTTOM_Y, fBot);

      const cTop = getMineralColorAtV(fTop);
      const cBot = getMineralColorAtV(fBot);
      const vTop = 1 - fTop;
      const vBot = 1 - fBot;

      for (let i = 0; i < bankSegments; i++) {
        const xa = THREE.MathUtils.lerp(xStart, xEnd, i / bankSegments);
        const xb = THREE.MathUtils.lerp(xStart, xEnd, (i + 1) / bankSegments);
        const uA = (xa - LEFT_END) / totalWidth;
        const uB = (xb - LEFT_END) / totalWidth;

        addQuad(
          [xa, yTop, FRONT_Z],
          [xa, yBot, FRONT_Z],
          [xb, yBot, FRONT_Z],
          [xb, yTop, FRONT_Z],
          cTop,
          cBot,
          [uA, vTop],
          [uA, vBot],
          [uB, vBot],
          [uB, vTop]
        );
      }
    }
  }

  buildFrontBank(LEFT_END, BOREHOLE_X - SHAFT_RADIUS);
  buildFrontBank(BOREHOLE_X + SHAFT_RADIUS, RIGHT_END);

  // 2. Curved rear wall of the borehole shaft (identical arc to groundGeometry.ts)
  for (let band = 0; band < verticalBands; band++) {
    const fTop = band / verticalBands;
    const fBot = (band + 1) / verticalBands;
    const yTop = THREE.MathUtils.lerp(AQUIFER_TOP_Y, AQUIFER_BOTTOM_Y, fTop);
    const yBot = THREE.MathUtils.lerp(AQUIFER_TOP_Y, AQUIFER_BOTTOM_Y, fBot);

    const cTop = getMineralColorAtV(fTop).multiplyScalar(0.76);
    const cBot = getMineralColorAtV(fBot).multiplyScalar(0.76);
    const vTop = 1 - fTop;
    const vBot = 1 - fBot;

    for (let i = 0; i < shaftArcSteps; i++) {
      const t0 = (i / shaftArcSteps) * Math.PI;
      const t1 = ((i + 1) / shaftArcSteps) * Math.PI;

      const x0 = BOREHOLE_X + SHAFT_RADIUS * Math.cos(t0);
      const x1 = BOREHOLE_X + SHAFT_RADIUS * Math.cos(t1);
      const z0 = FRONT_Z - WALL_DEPTH * Math.sin(t0);
      const z1 = FRONT_Z - WALL_DEPTH * Math.sin(t1);

      const u0 = (x0 - LEFT_END) / totalWidth;
      const u1 = (x1 - LEFT_END) / totalWidth;

      addQuad(
        [x0, yTop, z0],
        [x0, yBot, z0],
        [x1, yBot, z1],
        [x1, yTop, z1],
        cTop,
        cBot,
        [u0, vTop],
        [u0, vBot],
        [u1, vBot],
        [u1, vTop]
      );
    }
  }

  // 3. Lateral side return walls at LEFT_END and RIGHT_END
  [LEFT_END, RIGHT_END].forEach((x) => {
    const isLeft = x === LEFT_END;
    for (let band = 0; band < verticalBands; band++) {
      const fTop = band / verticalBands;
      const fBot = (band + 1) / verticalBands;
      const yTop = THREE.MathUtils.lerp(AQUIFER_TOP_Y, AQUIFER_BOTTOM_Y, fTop);
      const yBot = THREE.MathUtils.lerp(AQUIFER_TOP_Y, AQUIFER_BOTTOM_Y, fBot);

      const cTop = getMineralColorAtV(fTop).multiplyScalar(0.82);
      const cBot = getMineralColorAtV(fBot).multiplyScalar(0.82);
      const vTop = 1 - fTop;
      const vBot = 1 - fBot;

      if (isLeft) {
        addQuad(
          [x, yTop, FRONT_Z],
          [x, yBot, FRONT_Z],
          [x, yBot, BACK_Z],
          [x, yTop, BACK_Z],
          cTop,
          cBot,
          [0, vTop],
          [0, vBot],
          [1, vBot],
          [1, vTop]
        );
      } else {
        addQuad(
          [x, yTop, BACK_Z],
          [x, yBot, BACK_Z],
          [x, yBot, FRONT_Z],
          [x, yTop, FRONT_Z],
          cTop,
          cBot,
          [0, vTop],
          [0, vBot],
          [1, vBot],
          [1, vTop]
        );
      }
    }
  });

  // 4. Bottom horizontal closure caps so lower camera angles never expose an open underside
  const bottomShade = getMineralColorAtV(1).multiplyScalar(0.65);
  addQuad(
    [LEFT_END, AQUIFER_BOTTOM_Y, FRONT_Z],
    [LEFT_END, AQUIFER_BOTTOM_Y, BACK_Z],
    [RIGHT_END, AQUIFER_BOTTOM_Y, BACK_Z],
    [RIGHT_END, AQUIFER_BOTTOM_Y, FRONT_Z],
    bottomShade,
    bottomShade,
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 0]
  );

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Generates subtle conceptual porous-zone bedding lines along the front cut banks.
 */
export function makeAquiferStriations(): THREE.BufferGeometry {
  const vertices: number[] = [];
  const banks: ReadonlyArray<readonly [number, number]> = [
    [LEFT_END, BOREHOLE_X - SHAFT_RADIUS],
    [BOREHOLE_X + SHAFT_RADIUS, RIGHT_END],
  ];

  for (const [x0, x1] of banks) {
    for (const fraction of [0.28, 0.56, 0.82]) {
      const baseY = AQUIFER_TOP_Y - fraction * AQUIFER_HEIGHT;
      const start = x0 + 0.08;
      const end = x1 - 0.08;
      const segments = 12;

      for (let i = 0; i < segments; i++) {
        const xa = THREE.MathUtils.lerp(start, end, i / segments);
        const xb = THREE.MathUtils.lerp(start, end, (i + 1) / segments);
        const ya = baseY + 0.022 * Math.sin(xa * 2.1 + fraction * 6.0);
        const yb = baseY + 0.022 * Math.sin(xb * 2.1 + fraction * 6.0);
        vertices.push(xa, ya, FRONT_Z + 0.012, xb, yb, FRONT_Z + 0.012);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );
  return geometry;
}

/**
 * Computes exact vertex and triangle counts for geometry audit and documentation.
 */
export function getAquiferGeometryMetrics(
  geometry: THREE.BufferGeometry
): GeometryMetrics {
  const posAttr = geometry.getAttribute("position");
  const vertexCount = posAttr ? posAttr.count : 0;
  const triangleCount = geometry.index
    ? Math.floor(geometry.index.count / 3)
    : Math.floor(vertexCount / 3);
  return { vertexCount, triangleCount };
}
