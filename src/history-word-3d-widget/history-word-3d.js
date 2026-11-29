import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json';

const UNIFIED_3D_FONT = new FontLoader().parse(helvetikerBold);

const _vec2 = new THREE.Vector2();
const _targetScale = new THREE.Vector3();

export const HISTORY_WORD_MOTION_MODES = ['nebula', 'pulse', 'wave', 'orbit', 'tilt'];

function detectSoftwareWebGL() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function centerXAlignZ(geo) {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  const cx = (box.min.x + box.max.x) / 2;
  const cz = (box.min.z + box.max.z) / 2;
  geo.translate(-cx, 0, -cz);
  geo.computeBoundingBox();
  return geo.boundingBox.max.z;
}

function makeCurveTube(pts, radius, closed = false, tubularSegments = 36, tension = 0.08) {
  const curve = new THREE.CatmullRomCurve3(
    pts.map((p) => new THREE.Vector3(p[0], p[1], 0)),
    closed,
    'catmullrom',
    tension,
  );
  return new THREE.TubeGeometry(curve, tubularSegments, radius, 8, closed);
}

function dedupeContourPoints(pts, minDist = 0.008) {
  const out = [];
  for (const pt of pts) {
    if (
      out.length === 0 ||
      Math.hypot(pt.x - out[out.length - 1][0], pt.y - out[out.length - 1][1]) >= minDist
    ) {
      out.push([pt.x, pt.y]);
    }
  }
  if (
    out.length > 1 &&
    Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < minDist
  ) {
    out.pop();
  }
  return out;
}

function buildUnifiedGlyphDef(char) {
  const shapes = UNIFIED_3D_FONT.generateShapes(char, 0.62);
  if (!shapes || shapes.length === 0) return null;

  const probeGeo = new THREE.ShapeGeometry(shapes);
  probeGeo.computeBoundingBox();
  const box = probeGeo.boundingBox;
  probeGeo.dispose();
  if (!box) return null;

  const centerX = (box.min.x + box.max.x) / 2;
  const baselineY = -0.24;
  const spanW = Math.max(0.14, box.max.x - box.min.x);

  const neonCurves = [];
  for (const shape of shapes) {
    const outer = dedupeContourPoints(shape.getSpacedPoints(34)).map(([x, y]) => [
      x - centerX,
      y + baselineY,
    ]);
    if (outer.length >= 3) {
      neonCurves.push({ closed: true, pts: outer });
    }
    if (Array.isArray(shape.holes)) {
      for (const hole of shape.holes) {
        const inner = dedupeContourPoints(hole.getSpacedPoints(22)).map(([x, y]) => [
          x - centerX,
          y + baselineY,
        ]);
        if (inner.length >= 3) {
          neonCurves.push({ closed: true, pts: inner });
        }
      }
    }
  }

  return {
    shapes,
    centerX,
    baselineY,
    width: spanW + 0.03,
    neonCurves,
  };
}

/**
 * Sculpted 3D glyph definitions for "Question" and digits "0"-"9".
 * Each definition returns { shape, width, neonCurves, extraOrbs }.
 * Coordinates preserve authentic typographic baseline alignment.
 */
function buildGlyphDef(char) {
  switch (char) {
    // -------------------- "History" & "Question" LETTERS --------------------
    case 'H': {
      const s = new THREE.Shape();
      s.moveTo(-0.24, -0.24);
      s.lineTo(-0.11, -0.24);
      s.lineTo(-0.11, 0.01);
      s.lineTo(0.11, 0.01);
      s.lineTo(0.11, -0.24);
      s.lineTo(0.24, -0.24);
      s.lineTo(0.24, 0.35);
      s.lineTo(0.11, 0.35);
      s.lineTo(0.11, 0.12);
      s.lineTo(-0.11, 0.12);
      s.lineTo(-0.11, 0.35);
      s.lineTo(-0.24, 0.35);
      s.closePath();

      return {
        shapes: [s],
        width: 0.54,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.175, 0.31],
              [-0.175, -0.20],
            ],
          },
          {
            closed: false,
            pts: [
              [0.175, 0.31],
              [0.175, -0.20],
            ],
          },
          {
            closed: false,
            pts: [
              [-0.17, 0.065],
              [0.17, 0.065],
            ],
          },
        ],
      };
    }

    case 'r': {
      const s = new THREE.Shape();
      s.moveTo(-0.17, -0.24);
      s.lineTo(-0.05, -0.24);
      s.lineTo(-0.05, 0.03);
      s.quadraticCurveTo(-0.04, 0.12, 0.06, 0.12);
      s.quadraticCurveTo(0.11, 0.12, 0.15, 0.09);
      s.lineTo(0.18, 0.19);
      s.quadraticCurveTo(0.11, 0.22, 0.04, 0.22);
      s.quadraticCurveTo(-0.02, 0.22, -0.06, 0.14);
      s.lineTo(-0.06, 0.20);
      s.lineTo(-0.17, 0.20);
      s.closePath();

      return {
        shapes: [s],
        width: 0.39,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.11, -0.20],
              [-0.11, 0.17],
            ],
          },
          {
            closed: false,
            pts: [
              [-0.11, 0.07],
              [-0.03, 0.16],
              [0.06, 0.17],
              [0.14, 0.14],
            ],
          },
        ],
      };
    }

    case 'y': {
      const s = new THREE.Shape();
      s.moveTo(-0.23, 0.20);
      s.lineTo(-0.10, 0.20);
      s.lineTo(-0.005, -0.08);
      s.lineTo(0.10, 0.20);
      s.lineTo(0.23, 0.20);
      s.lineTo(0.05, -0.25);
      s.quadraticCurveTo(0.01, -0.35, -0.05, -0.39);
      s.lineTo(-0.16, -0.39);
      s.lineTo(-0.17, -0.29);
      s.lineTo(-0.10, -0.29);
      s.quadraticCurveTo(-0.07, -0.29, -0.055, -0.22);
      s.closePath();

      return {
        shapes: [s],
        width: 0.48,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.165, 0.17],
              [-0.01, -0.20],
            ],
          },
          {
            closed: false,
            pts: [
              [0.165, 0.17],
              [0.0, -0.22],
              [-0.07, -0.33],
              [-0.14, -0.34],
            ],
          },
        ],
      };
    }

    case 'Q': {
      const s = new THREE.Shape();
      s.absellipse(0, 0.04, 0.30, 0.34, 0, Math.PI * 2, false, 0);
      const hole = new THREE.Path();
      hole.absellipse(0, 0.04, 0.175, 0.22, 0, Math.PI * 2, true, 0);
      s.holes.push(hole);

      // Tail of Q
      const tail = new THREE.Shape();
      tail.moveTo(0.06, -0.13);
      tail.lineTo(0.18, -0.10);
      tail.lineTo(0.37, -0.35);
      tail.lineTo(0.22, -0.37);
      tail.closePath();

      return {
        shapes: [s, tail],
        width: 0.64,
        neonCurves: [
          {
            closed: true,
            pts: [
              [0, 0.32],
              [0.18, 0.24],
              [0.24, 0.04],
              [0.18, -0.16],
              [0, -0.24],
              [-0.18, -0.16],
              [-0.24, 0.04],
              [-0.18, 0.24],
            ],
          },
          {
            closed: false,
            pts: [
              [0.11, -0.13],
              [0.20, -0.24],
              [0.29, -0.35],
            ],
          },
        ],
      };
    }

    case 'u': {
      const s = new THREE.Shape();
      s.moveTo(-0.23, 0.20);
      s.lineTo(-0.11, 0.20);
      s.lineTo(-0.11, -0.04);
      s.absellipse(0, -0.04, 0.11, 0.10, Math.PI, Math.PI * 2, false, 0);
      s.lineTo(0.11, 0.20);
      s.lineTo(0.23, 0.20);
      s.lineTo(0.23, -0.22);
      s.lineTo(0.11, -0.22);
      s.lineTo(0.11, -0.16);
      s.quadraticCurveTo(0.03, -0.24, -0.06, -0.24);
      s.quadraticCurveTo(-0.23, -0.24, -0.23, -0.03);
      s.closePath();

      return {
        shapes: [s],
        width: 0.49,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.17, 0.18],
              [-0.17, -0.06],
              [-0.09, -0.17],
              [0.04, -0.17],
              [0.17, -0.08],
              [0.17, 0.18],
            ],
          },
          {
            closed: false,
            pts: [
              [0.17, -0.05],
              [0.17, -0.20],
            ],
          },
        ],
      };
    }

    case 'e': {
      const s = new THREE.Shape();
      s.absellipse(0, -0.01, 0.23, 0.23, 0.28, Math.PI * 1.85, false, 0);
      s.lineTo(0.16, -0.17);
      s.quadraticCurveTo(0.06, -0.24, -0.02, -0.24);
      s.absellipse(0, -0.01, 0.23, 0.23, -1.45, 0.15, true, 0);
      // Use clean outer ring + crossbar for crisp triangulation
      const outer = new THREE.Shape();
      outer.moveTo(0.22, -0.03);
      outer.lineTo(-0.10, -0.03);
      outer.lineTo(-0.10, -0.08);
      outer.quadraticCurveTo(-0.08, -0.15, 0.03, -0.15);
      outer.quadraticCurveTo(0.12, -0.15, 0.18, -0.10);
      outer.lineTo(0.22, -0.18);
      outer.quadraticCurveTo(0.12, -0.24, 0.0, -0.24);
      outer.absellipse(0, -0.01, 0.23, 0.23, -Math.PI / 2, Math.PI * 1.92, true, 0);
      outer.closePath();

      // Simpler guaranteed-clean 'e' polygon with hole
      const eShape = new THREE.Shape();
      eShape.moveTo(0.22, -0.04);
      eShape.lineTo(-0.11, -0.04);
      eShape.quadraticCurveTo(-0.10, -0.14, 0.02, -0.14);
      eShape.quadraticCurveTo(0.11, -0.14, 0.17, -0.09);
      eShape.lineTo(0.21, -0.18);
      eShape.quadraticCurveTo(0.12, -0.24, 0.0, -0.24);
      eShape.quadraticCurveTo(-0.23, -0.24, -0.23, -0.01);
      eShape.quadraticCurveTo(-0.23, 0.22, 0.0, 0.22);
      eShape.quadraticCurveTo(0.22, 0.22, 0.22, 0.0);
      eShape.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-0.11, 0.04);
      hole.lineTo(0.11, 0.04);
      hole.quadraticCurveTo(0.10, 0.13, 0.0, 0.13);
      hole.quadraticCurveTo(-0.10, 0.13, -0.11, 0.04);
      hole.closePath();
      eShape.holes.push(hole);

      return {
        shapes: [eShape],
        width: 0.48,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.14, 0.0],
              [0.16, 0.0],
              [0.14, 0.12],
              [0.0, 0.17],
              [-0.14, 0.11],
              [-0.17, -0.02],
              [-0.13, -0.14],
              [0.01, -0.19],
              [0.16, -0.14],
            ],
          },
        ],
      };
    }

    case 's': {
      const s = new THREE.Shape();
      s.moveTo(0.16, 0.18);
      s.quadraticCurveTo(0.06, 0.22, -0.04, 0.22);
      s.quadraticCurveTo(-0.20, 0.22, -0.20, 0.09);
      s.quadraticCurveTo(-0.20, -0.01, -0.03, -0.05);
      s.quadraticCurveTo(0.08, -0.08, 0.08, -0.12);
      s.quadraticCurveTo(0.08, -0.15, -0.02, -0.15);
      s.quadraticCurveTo(-0.11, -0.15, -0.18, -0.11);
      s.lineTo(-0.20, -0.20);
      s.quadraticCurveTo(-0.10, -0.24, 0.01, -0.24);
      s.quadraticCurveTo(0.20, -0.24, 0.20, -0.10);
      s.quadraticCurveTo(0.20, 0.01, 0.02, 0.05);
      s.quadraticCurveTo(-0.08, 0.08, -0.08, 0.11);
      s.quadraticCurveTo(-0.08, 0.14, 0.01, 0.14);
      s.quadraticCurveTo(0.09, 0.14, 0.14, 0.11);
      s.closePath();

      return {
        shapes: [s],
        width: 0.43,
        neonCurves: [
          {
            closed: false,
            pts: [
              [0.13, 0.15],
              [0.0, 0.18],
              [-0.13, 0.13],
              [-0.12, 0.04],
              [0.01, 0.0],
              [0.13, -0.06],
              [0.13, -0.15],
              [-0.01, -0.19],
              [-0.16, -0.16],
            ],
          },
        ],
      };
    }

    case 't': {
      const s = new THREE.Shape();
      s.moveTo(-0.06, 0.30);
      s.lineTo(0.06, 0.30);
      s.lineTo(0.06, 0.20);
      s.lineTo(0.17, 0.20);
      s.lineTo(0.17, 0.10);
      s.lineTo(0.06, 0.10);
      s.lineTo(0.06, -0.11);
      s.quadraticCurveTo(0.06, -0.15, 0.12, -0.15);
      s.lineTo(0.17, -0.14);
      s.lineTo(0.18, -0.22);
      s.quadraticCurveTo(0.10, -0.24, 0.04, -0.24);
      s.quadraticCurveTo(-0.06, -0.24, -0.06, -0.11);
      s.lineTo(-0.06, 0.10);
      s.lineTo(-0.15, 0.10);
      s.lineTo(-0.15, 0.20);
      s.lineTo(-0.06, 0.20);
      s.closePath();

      return {
        shapes: [s],
        width: 0.37,
        neonCurves: [
          {
            closed: false,
            pts: [
              [0.0, 0.28],
              [0.0, -0.12],
              [0.05, -0.19],
              [0.14, -0.18],
            ],
          },
          {
            closed: false,
            pts: [
              [-0.13, 0.15],
              [0.14, 0.15],
            ],
          },
        ],
      };
    }

    case 'i': {
      const s = new THREE.Shape();
      s.moveTo(-0.09, -0.22);
      s.lineTo(0.09, -0.22);
      s.lineTo(0.09, -0.14);
      s.lineTo(0.058, -0.14);
      s.lineTo(0.058, 0.12);
      s.lineTo(0.085, 0.12);
      s.lineTo(0.085, 0.20);
      s.lineTo(-0.085, 0.20);
      s.lineTo(-0.085, 0.12);
      s.lineTo(-0.058, 0.12);
      s.lineTo(-0.058, -0.14);
      s.lineTo(-0.09, -0.14);
      s.closePath();

      return {
        shapes: [s],
        width: 0.24,
        neonCurves: [
          {
            closed: false,
            pts: [
              [0.0, 0.17],
              [0.0, -0.19],
            ],
          },
        ],
        hasPearlDot: { x: 0, y: 0.31, r: 0.072 },
      };
    }

    case 'o': {
      const s = new THREE.Shape();
      s.absellipse(0, -0.01, 0.23, 0.23, 0, Math.PI * 2, false, 0);
      const hole = new THREE.Path();
      hole.absellipse(0, -0.01, 0.105, 0.125, 0, Math.PI * 2, true, 0);
      s.holes.push(hole);

      return {
        shapes: [s],
        width: 0.49,
        neonCurves: [
          {
            closed: true,
            pts: [
              [0, 0.17],
              [0.13, 0.11],
              [0.17, -0.01],
              [0.13, -0.13],
              [0, -0.18],
              [-0.13, -0.13],
              [-0.17, -0.01],
              [-0.13, 0.11],
            ],
          },
        ],
      };
    }

    case 'n': {
      const s = new THREE.Shape();
      s.moveTo(-0.23, -0.22);
      s.lineTo(-0.11, -0.22);
      s.lineTo(-0.11, 0.04);
      s.absellipse(0, 0.04, 0.11, 0.095, Math.PI, 0, true, 0);
      s.lineTo(0.11, -0.22);
      s.lineTo(0.23, -0.22);
      s.lineTo(0.23, 0.03);
      s.quadraticCurveTo(0.23, 0.22, 0.06, 0.22);
      s.quadraticCurveTo(-0.04, 0.22, -0.11, 0.14);
      s.lineTo(-0.11, 0.20);
      s.lineTo(-0.23, 0.20);
      s.closePath();

      return {
        shapes: [s],
        width: 0.49,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.17, -0.19],
              [-0.17, 0.18],
            ],
          },
          {
            closed: false,
            pts: [
              [-0.17, 0.05],
              [-0.08, 0.15],
              [0.06, 0.16],
              [0.17, 0.07],
              [0.17, -0.19],
            ],
          },
        ],
      };
    }

    // -------------------- DIGITS 0 - 9 --------------------
    case '0': {
      const s = new THREE.Shape();
      s.absellipse(0, 0.0, 0.27, 0.36, 0, Math.PI * 2, false, 0);
      const hole = new THREE.Path();
      hole.absellipse(0, 0.0, 0.13, 0.225, 0, Math.PI * 2, true, 0);
      s.holes.push(hole);

      return {
        shapes: [s],
        width: 0.57,
        neonCurves: [
          {
            closed: true,
            pts: [
              [0, 0.29],
              [0.15, 0.21],
              [0.20, 0.0],
              [0.15, -0.21],
              [0, -0.29],
              [-0.15, -0.21],
              [-0.20, 0.0],
              [-0.15, 0.21],
            ],
          },
        ],
      };
    }

    case '1': {
      const s = new THREE.Shape();
      s.moveTo(-0.16, -0.35);
      s.lineTo(0.18, -0.35);
      s.lineTo(0.18, -0.24);
      s.lineTo(0.08, -0.24);
      s.lineTo(0.08, 0.35);
      s.lineTo(-0.04, 0.35);
      s.lineTo(-0.18, 0.21);
      s.lineTo(-0.11, 0.12);
      s.lineTo(-0.05, 0.17);
      s.lineTo(-0.05, -0.24);
      s.lineTo(-0.16, -0.24);
      s.closePath();

      return {
        shapes: [s],
        width: 0.42,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.13, 0.18],
              [0.015, 0.28],
              [0.015, -0.29],
            ],
          },
          {
            closed: false,
            pts: [
              [-0.13, -0.29],
              [0.15, -0.29],
            ],
          },
        ],
      };
    }

    case '2': {
      const s = new THREE.Shape();
      s.moveTo(-0.24, -0.35);
      s.lineTo(0.24, -0.35);
      s.lineTo(0.24, -0.22);
      s.lineTo(-0.05, -0.22);
      s.quadraticCurveTo(0.05, -0.10, 0.16, 0.02);
      s.quadraticCurveTo(0.24, 0.11, 0.24, 0.20);
      s.quadraticCurveTo(0.24, 0.36, 0.0, 0.36);
      s.quadraticCurveTo(-0.20, 0.36, -0.24, 0.20);
      s.lineTo(-0.11, 0.17);
      s.quadraticCurveTo(-0.08, 0.25, 0.0, 0.25);
      s.quadraticCurveTo(0.10, 0.25, 0.10, 0.18);
      s.quadraticCurveTo(0.10, 0.11, 0.02, 0.03);
      s.lineTo(-0.24, -0.24);
      s.closePath();

      return {
        shapes: [s],
        width: 0.54,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.17, 0.20],
              [-0.08, 0.29],
              [0.06, 0.30],
              [0.17, 0.21],
              [0.14, 0.08],
              [0.0, -0.07],
              [-0.16, -0.28],
              [0.20, -0.28],
            ],
          },
        ],
      };
    }

    case '3': {
      const s = new THREE.Shape();
      s.moveTo(-0.22, 0.23);
      s.quadraticCurveTo(-0.14, 0.36, 0.01, 0.36);
      s.quadraticCurveTo(0.23, 0.36, 0.23, 0.19);
      s.quadraticCurveTo(0.23, 0.07, 0.11, 0.02);
      s.quadraticCurveTo(0.25, -0.04, 0.25, -0.16);
      s.quadraticCurveTo(0.25, -0.36, 0.0, -0.36);
      s.quadraticCurveTo(-0.17, -0.36, -0.24, -0.23);
      s.lineTo(-0.12, -0.17);
      s.quadraticCurveTo(-0.07, -0.24, 0.01, -0.24);
      s.quadraticCurveTo(0.11, -0.24, 0.11, -0.15);
      s.quadraticCurveTo(0.11, -0.05, -0.03, -0.05);
      s.lineTo(-0.08, -0.05);
      s.lineTo(-0.08, 0.06);
      s.lineTo(-0.02, 0.06);
      s.quadraticCurveTo(0.10, 0.06, 0.10, 0.16);
      s.quadraticCurveTo(0.10, 0.25, 0.0, 0.25);
      s.quadraticCurveTo(-0.08, 0.25, -0.12, 0.18);
      s.closePath();

      return {
        shapes: [s],
        width: 0.54,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.16, 0.22],
              [0.0, 0.30],
              [0.16, 0.22],
              [0.14, 0.08],
              [-0.04, 0.01],
              [0.15, -0.07],
              [0.17, -0.22],
              [0.0, -0.30],
              [-0.17, -0.21],
            ],
          },
        ],
      };
    }

    case '4': {
      const s = new THREE.Shape();
      s.moveTo(0.04, -0.35);
      s.lineTo(0.18, -0.35);
      s.lineTo(0.18, -0.19);
      s.lineTo(0.27, -0.19);
      s.lineTo(0.27, -0.06);
      s.lineTo(0.18, -0.06);
      s.lineTo(0.18, 0.35);
      s.lineTo(0.01, 0.35);
      s.lineTo(-0.27, -0.07);
      s.lineTo(-0.27, -0.19);
      s.lineTo(0.04, -0.19);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(0.04, -0.06);
      hole.lineTo(-0.12, -0.06);
      hole.lineTo(0.04, 0.18);
      hole.closePath();
      s.holes.push(hole);

      return {
        shapes: [s],
        width: 0.58,
        neonCurves: [
          {
            closed: false,
            pts: [
              [0.11, 0.30],
              [0.11, -0.31],
            ],
          },
          {
            closed: false,
            pts: [
              [0.09, 0.27],
              [-0.19, -0.12],
              [0.24, -0.125],
            ],
          },
        ],
      };
    }

    case '5': {
      const s = new THREE.Shape();
      s.moveTo(-0.18, 0.35);
      s.lineTo(0.22, 0.35);
      s.lineTo(0.22, 0.22);
      s.lineTo(-0.07, 0.22);
      s.lineTo(-0.09, 0.08);
      s.quadraticCurveTo(-0.03, 0.11, 0.04, 0.11);
      s.quadraticCurveTo(0.25, 0.11, 0.25, -0.12);
      s.quadraticCurveTo(0.25, -0.36, -0.01, -0.36);
      s.quadraticCurveTo(-0.18, -0.36, -0.25, -0.22);
      s.lineTo(-0.13, -0.15);
      s.quadraticCurveTo(-0.08, -0.24, 0.0, -0.24);
      s.quadraticCurveTo(0.11, -0.24, 0.11, -0.12);
      s.quadraticCurveTo(0.11, -0.01, -0.01, -0.01);
      s.quadraticCurveTo(-0.08, -0.01, -0.13, -0.05);
      s.lineTo(-0.22, -0.01);
      s.closePath();

      return {
        shapes: [s],
        width: 0.55,
        neonCurves: [
          {
            closed: false,
            pts: [
              [0.18, 0.285],
              [-0.13, 0.285],
              [-0.15, 0.03],
              [0.02, 0.05],
              [0.17, -0.03],
              [0.17, -0.19],
              [0.0, -0.30],
              [-0.18, -0.20],
            ],
          },
        ],
      };
    }

    case '6': {
      const s = new THREE.Shape();
      s.moveTo(0.16, 0.32);
      s.quadraticCurveTo(0.05, 0.36, -0.04, 0.36);
      s.quadraticCurveTo(-0.26, 0.36, -0.26, 0.0);
      s.quadraticCurveTo(-0.26, -0.36, 0.01, -0.36);
      s.quadraticCurveTo(0.26, -0.36, 0.26, -0.11);
      s.quadraticCurveTo(0.26, 0.11, 0.03, 0.11);
      s.quadraticCurveTo(-0.06, 0.11, -0.12, 0.05);
      s.quadraticCurveTo(-0.11, 0.24, 0.01, 0.24);
      s.quadraticCurveTo(0.08, 0.24, 0.14, 0.21);
      s.closePath();

      const hole = new THREE.Path();
      hole.absellipse(0.0, -0.12, 0.12, 0.125, 0, Math.PI * 2, true, 0);
      s.holes.push(hole);

      return {
        shapes: [s],
        width: 0.56,
        neonCurves: [
          {
            closed: false,
            pts: [
              [0.12, 0.28],
              [-0.04, 0.30],
              [-0.18, 0.16],
              [-0.19, -0.08],
              [-0.12, -0.25],
              [0.04, -0.30],
              [0.18, -0.18],
              [0.17, -0.02],
              [0.01, 0.05],
              [-0.15, -0.04],
            ],
          },
        ],
      };
    }

    case '7': {
      const s = new THREE.Shape();
      s.moveTo(-0.24, 0.35);
      s.lineTo(0.25, 0.35);
      s.lineTo(0.25, 0.22);
      s.lineTo(0.01, -0.35);
      s.lineTo(-0.15, -0.35);
      s.lineTo(0.08, 0.22);
      s.lineTo(-0.24, 0.22);
      s.closePath();

      return {
        shapes: [s],
        width: 0.54,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.20, 0.285],
              [0.19, 0.285],
              [-0.06, -0.30],
            ],
          },
        ],
      };
    }

    case '8': {
      const s = new THREE.Shape();
      s.moveTo(0.0, 0.36);
      s.quadraticCurveTo(0.23, 0.36, 0.23, 0.18);
      s.quadraticCurveTo(0.23, 0.07, 0.13, 0.02);
      s.quadraticCurveTo(0.26, -0.04, 0.26, -0.16);
      s.quadraticCurveTo(0.26, -0.36, 0.0, -0.36);
      s.quadraticCurveTo(-0.26, -0.36, -0.26, -0.16);
      s.quadraticCurveTo(-0.26, -0.04, -0.13, 0.02);
      s.quadraticCurveTo(-0.23, 0.07, -0.23, 0.18);
      s.quadraticCurveTo(-0.23, 0.36, 0.0, 0.36);
      s.closePath();

      const topHole = new THREE.Path();
      topHole.absellipse(0, 0.17, 0.105, 0.09, 0, Math.PI * 2, true, 0);
      s.holes.push(topHole);

      const botHole = new THREE.Path();
      botHole.absellipse(0, -0.16, 0.12, 0.105, 0, Math.PI * 2, true, 0);
      s.holes.push(botHole);

      return {
        shapes: [s],
        width: 0.56,
        neonCurves: [
          {
            closed: true,
            pts: [
              [0, 0.30],
              [0.16, 0.18],
              [0.09, 0.03],
              [-0.17, -0.14],
              [0, -0.30],
              [0.18, -0.15],
              [-0.09, 0.03],
              [-0.16, 0.18],
            ],
          },
        ],
      };
    }

    case '9': {
      const s = new THREE.Shape();
      s.moveTo(-0.18, -0.32);
      s.quadraticCurveTo(-0.07, -0.36, 0.03, -0.36);
      s.quadraticCurveTo(0.26, -0.36, 0.26, 0.01);
      s.quadraticCurveTo(0.26, 0.36, -0.01, 0.36);
      s.quadraticCurveTo(-0.26, 0.36, -0.26, 0.11);
      s.quadraticCurveTo(-0.26, -0.11, -0.03, -0.11);
      s.quadraticCurveTo(0.06, -0.11, 0.12, -0.05);
      s.quadraticCurveTo(0.11, -0.24, -0.02, -0.24);
      s.quadraticCurveTo(-0.09, -0.24, -0.15, -0.21);
      s.closePath();

      const hole = new THREE.Path();
      hole.absellipse(0.0, 0.125, 0.12, 0.125, 0, Math.PI * 2, true, 0);
      s.holes.push(hole);

      return {
        shapes: [s],
        width: 0.56,
        neonCurves: [
          {
            closed: false,
            pts: [
              [-0.12, -0.28],
              [0.04, -0.30],
              [0.18, -0.16],
              [0.19, 0.08],
              [0.12, 0.25],
              [-0.04, 0.30],
              [-0.18, 0.18],
              [-0.17, 0.02],
              [-0.01, -0.05],
              [0.15, 0.04],
            ],
          },
        ],
      };
    }

    default:
      return null;
  }
}

/**
 * Fallback 3D sculpted glyph badge for any custom letters/symbols outside Q/u/e/s/t/i/o/n and 0-9.
 */
function createFallbackCharGroup(char, metalMat, maxAniso, disposables) {
  const group = new THREE.Group();
  const w = 160;
  const h = 220;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const ctx = albedoCanvas.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#334155');
  bg.addColorStop(0.5, '#64748b');
  bg.addColorStop(1, '#475569');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 144px Georgia, "Times New Roman", serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeText(char, w / 2, h / 2 + 4);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(char, w / 2, h / 2 + 4);

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const ectx = emissiveCanvas.getContext('2d');
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, w, h);
  ectx.textAlign = 'center';
  ectx.textBaseline = 'middle';
  ectx.font = '800 144px Georgia, "Times New Roman", serif';
  ectx.lineWidth = 4;
  ectx.strokeStyle = '#38bdf8';
  ectx.strokeText(char, w / 2, h / 2 + 4);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;

  const emap = new THREE.CanvasTexture(emissiveCanvas);
  emap.colorSpace = THREE.SRGBColorSpace;
  emap.anisotropy = maxAniso;

  const faceGeo = new THREE.BoxGeometry(0.46, 0.62, 0.22);
  const faceMat = new THREE.MeshStandardMaterial({
    map,
    emissive: 0x38bdf8,
    emissiveMap: emap,
    emissiveIntensity: 1.8,
    metalness: 0.78,
    roughness: 0.26,
  });

  const mesh = new THREE.Mesh(faceGeo, [metalMat, metalMat, metalMat, metalMat, faceMat, metalMat]);
  mesh.position.y = 0.02;
  group.add(mesh);

  disposables.push(map, emap, faceGeo, faceMat);
  return { group, hitMesh: mesh, width: 0.50 };
}

/**
 * Procedural brushed titanium-silver metallic texture + micro-grain bump map.
 */
function createTitaniumMetalTextures(maxAniso) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  const grad = cctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0.0, '#7c8ba1');
  grad.addColorStop(0.35, '#cbd5e1');
  grad.addColorStop(0.7, '#64748b');
  grad.addColorStop(1.0, '#a8b8cc');
  cctx.fillStyle = grad;
  cctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  let seed = 3137;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 12 + rand() * 36;
    const light = rand() > 0.45;
    cctx.strokeStyle = light ? 'rgba(241, 245, 249, 0.08)' : 'rgba(15, 23, 42, 0.09)';
    cctx.lineWidth = 0.8 + rand() * 1.1;
    cctx.beginPath();
    cctx.moveTo(x, y);
    cctx.lineTo(x + len, y + (rand() - 0.5) * 3);
    cctx.stroke();

    bctx.strokeStyle = light ? 'rgba(215, 215, 215, 0.14)' : 'rgba(45, 45, 45, 0.16)';
    bctx.lineWidth = 1;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + len, y + (rand() - 0.5) * 3);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

/**
 * Procedural cosmic nebula + hairline sci-fi HUD reticle shader backdrop.
 */
function createNebulaBackdropMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uSurge: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uSurge;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.02 + vec2(3.1, 1.7);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float t = uTime * 0.14;

        // Core cyan nebula cloud behind center & upper right
        float n1 = fbm(uv * vec2(3.6, 2.4) + vec2(t, -t * 0.6));
        float n2 = fbm(uv * vec2(5.2, 3.8) - vec2(t * 0.8, t * 0.5));

        vec2 centerVec = (uv - vec2(0.50, 0.48)) * vec2(1.0, 1.35);
        float centerMask = smoothstep(0.72, 0.08, length(centerVec));

        vec2 trVec = (uv - vec2(0.76, 0.72)) * vec2(1.1, 1.4);
        float trMask = smoothstep(0.55, 0.04, length(trVec));

        vec2 blVec = (uv - vec2(0.22, 0.24)) * vec2(1.1, 1.3);
        float blMask = smoothstep(0.50, 0.05, length(blVec));

        vec3 cyanGlow = vec3(0.14, 0.58, 0.92);
        vec3 iceCyan = vec3(0.45, 0.85, 1.0);
        vec3 indigoMist = vec3(0.32, 0.24, 0.62);

        float cloud = (centerMask * (0.45 + n1 * 0.85) + trMask * n2 * 0.85) * (0.7 + 0.3 * uIntensity);
        vec3 col = mix(vec3(0.02, 0.03, 0.07), cyanGlow, clamp(cloud * 0.58, 0.0, 1.0));
        col += iceCyan * pow(clamp(cloud * trMask * 1.3, 0.0, 1.0), 1.6) * 0.45;
        col += indigoMist * blMask * n2 * 0.42;

        // Subtle technical reticle grid lines
        float gx = smoothstep(0.992, 1.0, abs(cos(uv.x * 34.0)));
        float gy = smoothstep(0.992, 1.0, abs(cos(uv.y * 20.0)));
        float gridMask = smoothstep(0.85, 0.2, length(centerVec));
        col += vec3(0.22, 0.68, 0.95) * (gx + gy) * 0.045 * gridMask;

        // Radial surge flare on click
        col += vec3(0.35, 0.82, 1.0) * centerMask * uSurge * 0.35;

        float vignette = smoothstep(0.95, 0.16, length((uv - 0.5) * vec2(1.05, 1.25)));
        float alpha = clamp((cloud * 0.65 + blMask * 0.25 + uSurge * 0.2) * vignette, 0.0, 0.88);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Thin glowing HUD targeting reticle texture on a transparent plane.
 */
function createHudReticleTexture(maxAniso) {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.strokeStyle = 'rgba(103, 232, 249, 0.34)';
  ctx.lineWidth = 2;
  [240, 320, 410, 465].forEach((r, idx) => {
    ctx.save();
    if (idx % 2 === 1) ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Degree tick marks
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r0 = i % 4 === 0 ? 392 : 402;
    const r1 = 418;
    ctx.lineWidth = i % 4 === 0 ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Highlight orbital arc segments
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 348, -0.4, 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 348, Math.PI - 0.4, Math.PI + 0.55);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createFloorShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, 'rgba(14, 165, 233, 0.36)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.24)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoundEffects(initialVolume = 0.7) {
  let ctx = null;
  let masterVolume = Math.max(0, Math.min(1, initialVolume));

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, delay, duration, type = 'sine', gainAmt = 0.11, slideTo = null) {
    const audio = ensureContext();
    if (!audio || masterVolume <= 0.001) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainAmt * masterVolume, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    setVolume: (v) => {
      masterVolume = Math.max(0, Math.min(1, v));
    },
    playSurge: (idx = 4) => {
      const scale = [329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
      const base = scale[Math.abs(idx) % scale.length];
      playTone(130.81, 0, 0.28, 'sine', 0.13, 82.41);
      playTone(base, 0.015, 0.28, 'triangle', 0.10);
      playTone(base * 1.5, 0.05, 0.36, 'sine', 0.08);
    },
    dispose: () => {
      if (ctx) ctx.close().catch(() => {});
      ctx = null;
    },
  };
}

/**
 * Living Interactive 3D Word Emblem ("History").
 */
export function createHistoryWord3DWidget(container, userOptions = {}) {
  if (!container) {
    throw new Error('createHistoryWord3DWidget requires a valid DOM container element.');
  }

  const options = {
    word: 'History',
    motionMode: 'nebula', // 'nebula' | 'pulse' | 'wave' | 'orbit' | 'tilt'
    speed: 1.0,
    intensity: 1.0,
    background: '#050812',
    showStudioFloor: true,
    enableOrbit: true,
    enableInteractive: true,
    enableSoundFeedback: true,
    masterVolume: 70,
    onClick: null,
    onCharClick: null,
    onContextLost: null,
    ...userOptions,
  };

  let currentWord = String(options.word ?? 'History');
  let motionMode = HISTORY_WORD_MOTION_MODES.includes(options.motionMode)
    ? options.motionMode
    : 'nebula';
  let speed = Math.max(0.25, Math.min(2.5, Number(options.speed) || 1.0));
  let intensity = Math.max(0.25, Math.min(2.2, Number(options.intensity) || 1.0));
  let audioEnabled = Boolean(options.enableSoundFeedback);

  const sound = createSoundEffects((options.masterVolume ?? 70) / 100);
  const disposables = [];
  const dynamicDisposables = [];
  const isSoftwareGl = detectSoftwareWebGL();

  const width = container.clientWidth || 640;
  const height = container.clientHeight || 380;

  const scene = new THREE.Scene();
  if (options.background && options.background !== 'transparent') {
    scene.background = new THREE.Color(options.background);
    scene.fog = new THREE.FogExp2(options.background, 0.036);
  }

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 70);
  let currentSpanX = 5.2;
  const isInteractive = Boolean(options.enableInteractive);
  const camX = options.enableOrbit ? -0.32 : 0;
  const camY = options.enableOrbit ? 0.12 : 0.04;
  const getFittedZ = (aspect) => {
    const minDist = options.enableOrbit ? 6.8 : 2.85;
    const fitSpan = Math.max(3.8, currentSpanX + 1.45);
    return Math.max(minDist, fitSpan / (0.61146 * Math.max(aspect, 0.72)));
  };
  const DEFAULT_CAM_POS = new THREE.Vector3(camX, camY, getFittedZ(width / height));
  const DEFAULT_TARGET = new THREE.Vector3(0, -0.02, 0);
  camera.position.copy(DEFAULT_CAM_POS);
  camera.lookAt(DEFAULT_TARGET);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: options.background === 'transparent',
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  if (!options.background || options.background === 'transparent') {
    renderer.setClearColor(0x000000, 0);
  }
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.cursor = 'default';
  if (!isInteractive) {
    renderer.domElement.style.pointerEvents = 'none';
    renderer.domElement.style.touchAction = 'auto';
  }
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  disposables.push(pmrem, envTex);

  // Studio Lighting matching the cool cyan left + warm bronze/copper right reflections
  const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.72);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.9);
  keyLight.position.set(1.8, 4.0, 5.4);
  scene.add(keyLight);

  const coolLeftRim = new THREE.PointLight(0x38bdf8, 6.2, 16);
  coolLeftRim.position.set(-3.8, 0.8, 2.2);
  scene.add(coolLeftRim);

  const warmCopperRight = new THREE.PointLight(0xf59e0b, 4.8, 16);
  warmCopperRight.position.set(3.8, 1.1, 2.6);
  scene.add(warmCopperRight);

  const cyanBackGlow = new THREE.PointLight(0x67e8f9, 5.2, 14);
  cyanBackGlow.position.set(0, 0.1, -1.6);
  scene.add(cyanBackGlow);

  // Optional Obsidian Floor
  let shadowMesh = null;
  if (options.showStudioFloor) {
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x070b15,
      roughness: 0.42,
      metalness: 0.45,
    });
    const floorGeo = new THREE.PlaneGeometry(24, 16);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.38;
    scene.add(floor);

    const shadowTex = createFloorShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const shadowGeo = new THREE.PlaneGeometry(6.8, 2.8);
    shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -1.36, 0);
    scene.add(shadowMesh);

    disposables.push(floorMat, floorGeo, shadowTex, shadowMat, shadowGeo);
  }

  // Hero Assembly
  const emblemRoot = new THREE.Group();
  scene.add(emblemRoot);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Animated Cosmic Nebula Plane
  const nebulaMat = createNebulaBackdropMaterial();
  const nebulaGeo = new THREE.PlaneGeometry(11.4, 6.4);
  const nebulaPlane = new THREE.Mesh(nebulaGeo, nebulaMat);
  nebulaPlane.position.set(0, 0, -1.25);
  emblemRoot.add(nebulaPlane);
  disposables.push(nebulaMat, nebulaGeo);

  // Rotating Sci-Fi HUD Targeting Reticle Rings
  const reticleTex = createHudReticleTexture(maxAniso);
  const reticleMat = new THREE.MeshBasicMaterial({
    map: reticleTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const reticleGeo = new THREE.PlaneGeometry(4.8, 4.8);
  const reticleOuter = new THREE.Mesh(reticleGeo, reticleMat);
  reticleOuter.position.set(0, -0.02, -0.68);
  emblemRoot.add(reticleOuter);

  const reticleInnerMat = reticleMat.clone();
  reticleInnerMat.opacity = 0.35;
  const reticleInnerGeo = new THREE.PlaneGeometry(3.2, 3.2);
  const reticleInner = new THREE.Mesh(reticleInnerGeo, reticleInnerMat);
  reticleInner.position.set(0, -0.02, -0.52);
  emblemRoot.add(reticleInner);
  disposables.push(reticleTex, reticleMat, reticleGeo, reticleInnerMat, reticleInnerGeo);

  if (!options.background || options.background === 'transparent') {
    nebulaPlane.visible = false;
    reticleOuter.visible = false;
    reticleInner.visible = false;
  }

  // Brushed Titanium Metal Material
  const metalTex = createTitaniumMetalTextures(maxAniso);
  disposables.push(metalTex.map, metalTex.bumpMap);

  const baseMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8e2ee,
    map: metalTex.map,
    bumpMap: metalTex.bumpMap,
    bumpScale: 0.018,
    metalness: 0.9,
    roughness: 0.24,
    clearcoat: 0.42,
    clearcoatRoughness: 0.2,
    anisotropy: 0.72,
    emissive: 0x0a192f,
    emissiveIntensity: 0.22,
  });
  disposables.push(baseMetalMat);

  const textGroup = new THREE.Group();
  emblemRoot.add(textGroup);

  let charNodes = [];
  let charMeshes = [];

  function clearDynamicText() {
    while (textGroup.children.length > 0) {
      textGroup.remove(textGroup.children[0]);
    }
    dynamicDisposables.forEach((d) => d.dispose?.());
    dynamicDisposables.length = 0;
    charNodes = [];
    charMeshes = [];
  }

  function layoutLine(str, rowY, rowScale, rowIndexOffset, depth, bevelThick) {
    const chars = String(str || '').split('');
    if (chars.length === 0) return;

    const GAP = 0.055;
    const defs = chars.map((ch) => {
      if (ch === ' ') return { ch, space: true, width: 0.24 };
      const d = buildUnifiedGlyphDef(ch);
      if (d) return { ch, def: d, width: d.width };
      const leg = buildGlyphDef(ch);
      return leg ? { ch, def: leg, width: leg.width } : { ch, fallback: true, width: 0.44 };
    });

    const totalW =
      defs.reduce((acc, item) => acc + item.width, 0) + GAP * Math.max(0, defs.length - 1);

    const rowGroup = new THREE.Group();
    rowGroup.position.set(0, rowY, 0);
    rowGroup.scale.setScalar(rowScale);
    textGroup.add(rowGroup);

    let cursorX = -totalW / 2;

    defs.forEach((item, idx) => {
      const centerX = cursorX + item.width / 2;
      cursorX += item.width + GAP;
      if (item.space) return;

      const normX = totalW > 0 ? centerX / (totalW / 2) : 0;
      const archY = (1 - normX * normX) * 0.035;
      const digitLift = /[0-9]/.test(item.ch) ? 0.04 : 0;
      const baseY = archY + digitLift;
      const archZ = (1 - Math.abs(normX)) * 0.07;
      const baseRotY = -normX * 0.085;

      const holder = new THREE.Group();
      holder.position.set(centerX, baseY, archZ);
      holder.rotation.y = baseRotY;
      rowGroup.add(holder);

      const metalMat = baseMetalMat.clone();
      const neonMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 2.35,
        roughness: 0.15,
        metalness: 0.2,
      });
      dynamicDisposables.push(metalMat, neonMat);

      let hitMesh = null;

      if (item.def) {
        const charSub = new THREE.Group();
        holder.add(charSub);

        let frontZ = depth / 2 + bevelThick;
        item.def.shapes.forEach((shape) => {
          const geo = new THREE.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: true,
            bevelThickness: bevelThick,
            bevelSize: 0.018,
            bevelSegments: 3,
            curveSegments: 16,
          });
          // Center X around 0 and align typographic baseline + Z
          geo.computeBoundingBox();
          const cz = (geo.boundingBox.min.z + geo.boundingBox.max.z) / 2;
          const dx = -(item.def.centerX || 0);
          const dy = item.def.baselineY || 0;
          geo.translate(dx, dy, -cz);
          geo.computeBoundingBox();
          frontZ = geo.boundingBox.max.z;

          const mesh = new THREE.Mesh(geo, metalMat);
          charSub.add(mesh);
          dynamicDisposables.push(geo);
          if (!hitMesh) hitMesh = mesh;
        });

        // Glowing electric-cyan neon contour rim seated cleanly on the front face
        item.def.neonCurves.forEach((nc) => {
          const tubeGeo = makeCurveTube(nc.pts, 0.0085, nc.closed, 44, 0.08);
          const tubeMesh = new THREE.Mesh(tubeGeo, neonMat);
          tubeMesh.position.z = frontZ + 0.003;
          charSub.add(tubeMesh);
          dynamicDisposables.push(tubeGeo);
        });

        // Glowing pearl orb dot for lowercase 'i'
        if (item.def.hasPearlDot) {
          const d = item.def.hasPearlDot;
          const orbGeo = new THREE.SphereGeometry(d.r, 20, 20);
          const orbMat = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            emissive: 0x7dd3fc,
            emissiveIntensity: 1.85,
            roughness: 0.1,
            metalness: 0.1,
          });
          const orbMesh = new THREE.Mesh(orbGeo, orbMat);
          orbMesh.position.set(d.x, d.y, 0.02);
          charSub.add(orbMesh);
          dynamicDisposables.push(orbGeo, orbMat);
        }
      } else {
        const fb = createFallbackCharGroup(item.ch, metalMat, maxAniso, dynamicDisposables);
        holder.add(fb.group);
        hitMesh = fb.hitMesh;
      }

      if (hitMesh) {
        const globalIndex = rowIndexOffset + charNodes.length;
        hitMesh.userData = {
          char: item.ch,
          charIndex: globalIndex,
          rowIdx: idx,
          baseY,
          baseZ: archZ,
          baseRotY,
          rippleEnergy: 0,
          hoverMix: 0,
        };
        charNodes.push({ holder, hitMesh, metalMat, neonMat });
        charMeshes.push(hitMesh);
      }
    });
  }

  function rebuildTypography() {
    clearDynamicText();
    const wordStr = currentWord.trim();

    if (wordStr.length > 0) {
      layoutLine(wordStr, 0.0, 1.18, 0, 0.22, 0.028);
    }

    // Auto-fit overall scale if very long strings are entered
    const box = new THREE.Box3().setFromObject(textGroup);
    const spanX = box.max.x - box.min.x;
    const maxSpan = !options.enableOrbit ? 8.4 : 5.25;
    const fitScale = spanX > maxSpan ? maxSpan / spanX : 1.0;
    textGroup.scale.setScalar(fitScale);
    currentSpanX = Math.max(2.6, spanX * fitScale);
    if (typeof DEFAULT_CAM_POS !== 'undefined') {
      const cw = container.clientWidth || width || 1;
      const ch = container.clientHeight || height || 1;
      DEFAULT_CAM_POS.set(camX, camY, getFittedZ(cw / ch));
      if (!options.enableOrbit) {
        camera.position.copy(DEFAULT_CAM_POS);
        camera.lookAt(DEFAULT_TARGET);
      }
    }
  }

  rebuildTypography();

  // Floating Golden & Cyan Cosmic Dust Sparks (Points)
  const SPARK_COUNT = 78;
  const sparkPositions = new Float32Array(SPARK_COUNT * 3);
  const sparkColors = new Float32Array(SPARK_COUNT * 3);
  const sparkSeeds = new Float32Array(SPARK_COUNT * 4);

  const cyanSpark = new THREE.Color('#67e8f9');
  const warmGoldSpark = new THREE.Color('#fbbf24');
  const whiteSpark = new THREE.Color('#f8fafc');

  for (let i = 0; i < SPARK_COUNT; i++) {
    const x = (Math.random() - 0.5) * 8.0;
    const y = (Math.random() - 0.5) * 4.2;
    const z = (Math.random() - 0.5) * 2.0;
    sparkPositions[i * 3] = x;
    sparkPositions[i * 3 + 1] = y;
    sparkPositions[i * 3 + 2] = z;

    const pick = Math.random();
    const col = pick < 0.45 ? cyanSpark : pick < 0.85 ? warmGoldSpark : whiteSpark;
    sparkColors[i * 3] = col.r;
    sparkColors[i * 3 + 1] = col.g;
    sparkColors[i * 3 + 2] = col.b;

    sparkSeeds[i * 4] = x;
    sparkSeeds[i * 4 + 1] = Math.random();
    sparkSeeds[i * 4 + 2] = 0.4 + Math.random() * 0.85;
    sparkSeeds[i * 4 + 3] = 0.65 + Math.random() * 1.15;
  }

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  sparkGeo.setAttribute('aColor', new THREE.BufferAttribute(sparkColors, 3));
  sparkGeo.setAttribute('aSeed', new THREE.BufferAttribute(sparkSeeds, 4));

  const sparkMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uSurge: { value: 0.0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute vec4 aSeed;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uSurge;
      uniform float uPixelRatio;

      void main() {
        vColor = aColor;
        float life = fract(aSeed.y + uTime * 0.14 * aSeed.z);
        vec3 pos = position;
        pos.y += sin(uTime * 0.85 * aSeed.z + aSeed.y * 10.0) * 0.42 * uIntensity;
        pos.x = aSeed.x + cos(uTime * 0.65 * aSeed.z + aSeed.y * 12.0) * 0.35 * uIntensity;
        pos.z += sin(uTime * 0.9 + aSeed.y * 8.0) * 0.25;

        vAlpha = (0.45 + 0.55 * sin(life * 3.14159265)) * (0.65 + 0.35 * sin(uTime * 4.5 + aSeed.y * 22.0));
        vAlpha *= (0.85 + uSurge * 0.75);

        vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPos;
        gl_PointSize = (17.0 * aSeed.w * uPixelRatio) / max(1.0, -mvPos.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float glow = smoothstep(0.5, 0.05, d);
        float core = smoothstep(0.2, 0.0, d);
        vec3 col = mix(vColor, vec3(1.0), core * 0.7);
        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
  sparkPoints.renderOrder = 4;
  emblemRoot.add(sparkPoints);
  disposables.push(sparkGeo, sparkMat);

  // OrbitControls
  let controls = null;
  if (isInteractive && options.enableOrbit) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 14.5;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.update();
  }

  // Interaction & Raycasting
  const raycaster = new THREE.Raycaster();
  let pointerDownX = 0;
  let pointerDownY = 0;
  let pointerTiltX = 0;
  let pointerTiltY = 0;
  let hoveredIndex = -1;
  let surgeEnergy = 0;
  let cameraTransitioning = false;

  function triggerRipple(centerIndex = 4) {
    surgeEnergy = 1.0;
    charNodes.forEach(({ hitMesh }, idx) => {
      const dist = Math.abs(idx - centerIndex);
      hitMesh.userData.rippleEnergy = Math.max(
        hitMesh.userData.rippleEnergy,
        Math.exp(-dist * 0.28),
      );
    });
    if (audioEnabled) {
      sound.playSurge(centerIndex);
    }
  }

  function detectHoveredChar(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    _vec2.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_vec2, camera);
    const hits = raycaster.intersectObjects(charMeshes, false);
    if (hits.length > 0) {
      return hits[0].object.userData.charIndex;
    }
    return -1;
  }

  function onPointerMove(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTiltX = nx * 0.22;
    pointerTiltY = ny * 0.14;

    hoveredIndex = detectHoveredChar(e.clientX, e.clientY);
    renderer.domElement.style.cursor =
      hoveredIndex >= 0 ? 'pointer' : options.enableOrbit ? 'grab' : 'default';
  }

  function onPointerLeave() {
    pointerTiltX = 0;
    pointerTiltY = 0;
    hoveredIndex = -1;
    renderer.domElement.style.cursor = 'default';
  }

  function onPointerDown(e) {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
    if (cameraTransitioning) cameraTransitioning = false;
  }

  function onPointerUp(e) {
    if (Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY) > 6) return;

    const hitIdx = detectHoveredChar(e.clientX, e.clientY);
    if (hitIdx >= 0) {
      const node = charNodes[hitIdx];
      triggerRipple(hitIdx);
      const payload = { char: node.hitMesh.userData.char, index: hitIdx };
      options.onCharClick?.(node.hitMesh.userData.char, hitIdx);
      options.onClick?.(payload);
      return;
    }

    const rect = renderer.domElement.getBoundingClientRect();
    _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_vec2, camera);
    const bodyHits = raycaster.intersectObject(emblemRoot, true);
    if (bodyHits.length > 0) {
      triggerRipple(4);
      options.onClick?.({ char: null, index: null });
    }
  }

  function onContextLost(e) {
    e.preventDefault();
    options.onContextLost?.(true);
  }

  function onContextRestored() {
    options.onContextLost?.(false);
  }

  const domEl = renderer.domElement;
  if (isInteractive) {
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerleave', onPointerLeave);
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointerup', onPointerUp);
  }
  domEl.addEventListener('webglcontextlost', onContextLost);
  domEl.addEventListener('webglcontextrestored', onContextRestored);

  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    DEFAULT_CAM_POS.set(camX, camY, getFittedZ(aspect));
    if (cameraTransitioning || !options.enableOrbit) {
      camera.position.copy(DEFAULT_CAM_POS);
      camera.lookAt(DEFAULT_TARGET);
    }
    renderer.setSize(w, h);
  });
  resizeObserver.observe(container);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const clock = new THREE.Clock();
  let livePhase = 0;
  let frameId = 0;
  let disposed = false;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const syncState = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (syncState === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    livePhase += dt * speed;
    surgeEnergy = THREE.MathUtils.damp(surgeEnergy, 0, 5.2, dt);

    const amp = intensity;

    // Animate cosmic nebula & HUD rings & stardust sparks
    nebulaMat.uniforms.uTime.value = livePhase;
    nebulaMat.uniforms.uIntensity.value = amp;
    nebulaMat.uniforms.uSurge.value = surgeEnergy;

    sparkMat.uniforms.uTime.value = livePhase;
    sparkMat.uniforms.uIntensity.value = amp;
    sparkMat.uniforms.uSurge.value = surgeEnergy;

    reticleOuter.rotation.z = livePhase * 0.18;
    reticleInner.rotation.z = -livePhase * 0.32;
    reticleMat.opacity = 0.45 + Math.sin(livePhase * 1.8) * 0.12 + surgeEnergy * 0.35;

    // Shimmering dual-tone studio rim lights
    coolLeftRim.intensity = 5.8 + Math.sin(livePhase * 2.4) * 1.1 * amp + surgeEnergy * 4.0;
    warmCopperRight.intensity = 4.6 + Math.cos(livePhase * 2.0) * 0.9 * amp + surgeEnergy * 2.2;
    cyanBackGlow.intensity = 5.0 + Math.sin(livePhase * 3.1) * 1.2 * amp + surgeEnergy * 5.0;

    // Root Motion Modes
    let rootY = 0;
    let rootRotX = 0;
    let rootRotY = 0;
    let rootRotZ = 0;
    let rootScale = 1 + surgeEnergy * 0.045;

    if (motionMode === 'pulse') {
      const beat = Math.pow(Math.max(0, Math.sin(livePhase * 3.2)), 4);
      rootScale = 1 + beat * 0.055 * amp + surgeEnergy * 0.05;
      rootY = Math.sin(livePhase * 1.6) * 0.03 * amp;
      rootRotY = Math.cos(livePhase * 0.9) * 0.06 * amp + pointerTiltX * 0.4;
      rootRotX = pointerTiltY * 0.4;
    } else if (motionMode === 'wave') {
      rootY = Math.sin(livePhase * 1.5) * 0.05 * amp;
      rootRotY = Math.sin(livePhase * 0.85) * 0.09 * amp + pointerTiltX * 0.35;
      rootRotX = Math.cos(livePhase * 1.1) * 0.035 * amp + pointerTiltY * 0.35;
    } else if (motionMode === 'orbit') {
      rootY = Math.sin(livePhase * 1.4) * 0.05 * amp;
      rootRotY = Math.sin(livePhase * 0.95) * 0.19 * amp + pointerTiltX * 0.3;
      rootRotX = Math.sin(livePhase * 1.25) * 0.06 * amp + pointerTiltY * 0.3;
      rootRotZ = Math.cos(livePhase * 0.95) * 0.025 * amp;
    } else if (motionMode === 'tilt') {
      rootY = Math.sin(livePhase * 1.3) * 0.02 * amp;
      rootRotY = pointerTiltX * 1.35 * amp + Math.sin(livePhase * 0.65) * 0.03;
      rootRotX = pointerTiltY * 1.2 * amp + Math.cos(livePhase * 0.75) * 0.02;
      rootRotZ = -pointerTiltX * 0.14 * amp;
    } else {
      // 'nebula' default: heroic cinematic floating drift
      rootY = Math.sin(livePhase * 1.45) * 0.055 * amp;
      rootRotY = 0.08 + Math.sin(livePhase * 0.72) * 0.085 * amp + pointerTiltX * 0.45;
      rootRotX = Math.cos(livePhase * 1.0) * 0.032 * amp + pointerTiltY * 0.45;
      rootRotZ = Math.sin(livePhase * 0.85) * 0.014 * amp;
    }

    _targetScale.setScalar(rootScale);
    emblemRoot.scale.lerp(_targetScale, 1 - Math.exp(-10 * dt));
    emblemRoot.position.y = THREE.MathUtils.damp(emblemRoot.position.y, rootY, 8, dt);
    emblemRoot.rotation.x = THREE.MathUtils.damp(emblemRoot.rotation.x, rootRotX, 8, dt);
    emblemRoot.rotation.y = THREE.MathUtils.damp(emblemRoot.rotation.y, rootRotY, 8, dt);
    emblemRoot.rotation.z = THREE.MathUtils.damp(emblemRoot.rotation.z, rootRotZ, 8, dt);

    // Individual Character & Electric Neon Current Animation
    charNodes.forEach(({ holder, hitMesh, metalMat, neonMat }, i) => {
      const ud = hitMesh.userData;
      ud.rippleEnergy = THREE.MathUtils.damp(ud.rippleEnergy, 0, 4.5, dt);
      const isHovered = hoveredIndex === i ? 1 : 0;
      ud.hoverMix = THREE.MathUtils.damp(ud.hoverMix, isHovered, 10, dt);

      let dy = 0;
      let dz = ud.rippleEnergy * 0.3 + ud.hoverMix * 0.18;
      let rx = 0;
      let ry = ud.baseRotY;
      let rz = 0;
      let charScale = 1 + ud.rippleEnergy * 0.11 + ud.hoverMix * 0.07;

      const circuitWave = Math.pow(Math.max(0, Math.sin(livePhase * 2.8 - i * 0.52)), 3);

      if (motionMode === 'wave') {
        const w = livePhase * 2.8 - i * 0.45;
        dy = Math.sin(w) * 0.075 * amp;
        dz += Math.cos(w) * 0.08 * amp;
        rx = Math.sin(w) * 0.1 * amp;
        ry += Math.cos(w) * 0.08 * amp;
      } else if (motionMode === 'pulse') {
        const beat = Math.pow(Math.max(0, Math.sin(livePhase * 3.2 - i * 0.16)), 4);
        dz += beat * 0.12 * amp;
        charScale += beat * 0.07 * amp;
      } else {
        const h = livePhase * 2.1 + i * 0.48;
        dy = Math.sin(h) * 0.022 * amp;
        dz += Math.cos(h * 0.85) * 0.026 * amp;
        rx = Math.sin(h * 0.7) * 0.03 * amp;
      }

      holder.position.y = ud.baseY + dy;
      holder.position.z = ud.baseZ + dz;
      holder.rotation.x = rx;
      holder.rotation.y = ry;
      holder.rotation.z = rz;
      holder.scale.setScalar(charScale);

      // Electric neon cyan trace traveling pulse + hover/click illumination
      neonMat.emissiveIntensity =
        1.85 +
        circuitWave * 1.45 * amp +
        ud.rippleEnergy * 2.4 +
        ud.hoverMix * 1.3 +
        surgeEnergy * 1.6;
      metalMat.emissiveIntensity =
        0.18 + ud.rippleEnergy * 0.45 + ud.hoverMix * 0.35 + surgeEnergy * 0.25;
    });

    if (shadowMesh) {
      shadowMesh.material.opacity = THREE.MathUtils.clamp(
        0.82 - rootY * 1.5 + surgeEnergy * 0.2,
        0.45,
        0.95,
      );
    }

    if (cameraTransitioning && controls) {
      camera.position.lerp(DEFAULT_CAM_POS, 1 - Math.exp(-7 * dt));
      controls.target.lerp(DEFAULT_TARGET, 1 - Math.exp(-7 * dt));
      if (camera.position.distanceTo(DEFAULT_CAM_POS) < 0.015) {
        camera.position.copy(DEFAULT_CAM_POS);
        controls.target.copy(DEFAULT_TARGET);
        cameraTransitioning = false;
      }
    }

    if (controls) controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setWord: (nextWord) => {
      currentWord = String(nextWord ?? '');
      rebuildTypography();
      surgeEnergy = 0.72;
    },
    setMotionMode: (mode) => {
      if (HISTORY_WORD_MOTION_MODES.includes(mode)) {
        motionMode = mode;
      }
    },
    setSpeed: (nextSpeed) => {
      speed = Math.max(0.25, Math.min(2.5, Number(nextSpeed) || 1.0));
    },
    setIntensity: (nextIntensity) => {
      intensity = Math.max(0.25, Math.min(2.2, Number(nextIntensity) || 1.0));
    },
    setAudioEnabled: (enabled) => {
      audioEnabled = Boolean(enabled);
    },
    setMasterVolume: (percent) => {
      sound.setVolume(percent / 100);
    },
    pulse: (charIndex = 4) => {
      triggerRipple(charIndex);
    },
    resetCamera: () => {
      cameraTransitioning = true;
    },
    destroy: () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);
      controls?.dispose();
      clearDynamicText();
      disposables.forEach((d) => d.dispose?.());
      sound.dispose();
      renderer.dispose();
      if (domEl.parentElement === container) {
        container.removeChild(domEl);
      }
    },
  };
}
