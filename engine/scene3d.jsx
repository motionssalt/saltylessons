import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
import * as THREE from 'three';
import { PaperFold } from './paper-fold.jsx';
import { FLOORS, FONTS, theme } from './theme.mjs';

let sharedGL = null;
function getSharedRenderer(width, height) {
  if (typeof document === 'undefined') return null;
  if (!sharedGL) {
    try {
      const canvas = document.createElement('canvas');
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      renderer.localClippingEnabled = true;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(1);
      sharedGL = { renderer, canvas };
    } catch {
      return null;
    }
  }
  const w = Math.max(64, Math.round(width));
  const h = Math.max(64, Math.round(height));
  if (sharedGL.canvas.width !== w || sharedGL.canvas.height !== h) {
    sharedGL.renderer.setSize(w, h, false);
  }
  return sharedGL;
}

const COLOR_HEX = {
  teal: () => theme.teal,
  gold: () => theme.gold,
  goldText: () => theme.goldText,
  rose: () => theme.rose,
  green: () => theme.green,
  ink: () => theme.ink,
  surface: () => theme.surface,
  muted: () => theme.muted,
};

function resolveHex(c, fallback = '#2E50E9') {
  if (!c) return fallback;
  if (COLOR_HEX[c]) return COLOR_HEX[c]();
  return c;
}

function evalSurface(kind, x, z) {
  if (kind === 'saddle') return 0.42 * (x * x - z * z);
  if (kind === 'sinewave') return 0.55 * Math.sin(x * 1.45) * Math.cos(z * 1.45);
  if (kind === 'hill') return 1.35 * Math.exp(-0.55 * (x * x + z * z)) - 0.35;
  if (kind === 'plane') return 0.35 * x - 0.25 * z;
  // default paraboloid: z = x^2 + y^2 (rendered Y-up)
  return 0.42 * (x * x + z * z) - 0.55;
}

function buildParametricGeometry(kind, segs = 28, span = 1.65) {
  const geom = new THREE.PlaneGeometry(span * 2, span * 2, segs, segs);
  geom.rotateX(-Math.PI / 2);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, evalSurface(kind, x, z));
  }
  geom.computeVertexNormals();
  return geom;
}

function buildBaseGeometry(a) {
  const shape = a.shape ?? 'cube';
  const r = a.radius ?? 1.05;
  const ht = a.height ?? 2.1;
  switch (shape) {
    case 'sphere':
      return { geom: new THREE.SphereGeometry(r, 36, 24), solid: true };
    case 'cylinder':
      return { geom: new THREE.CylinderGeometry(r * 0.88, r * 0.88, ht, 36, 1), solid: true };
    case 'cone':
      return { geom: new THREE.ConeGeometry(r * 0.96, ht, 40, 1), solid: true };
    case 'torus':
      return { geom: new THREE.TorusGeometry(r * 0.88, r * 0.34, 24, 48), solid: true };
    case 'prism':
      return { geom: new THREE.CylinderGeometry(r, r, ht, a.sides ?? 3, 1), solid: true };
    case 'paraboloid':
    case 'saddle':
    case 'hill':
    case 'sinewave':
    case 'plane':
      return { geom: buildParametricGeometry(shape, a.segs ?? 26, a.span ?? 1.55), solid: false };
    case 'vectors':
      return { geom: null, solid: false };
    case 'cube':
    default:
      return { geom: new THREE.BoxGeometry(r * 1.65, r * 1.65, r * 1.65), solid: true };
  }
}

function makeCamera(w, h, s, a) {
  const aspect = Math.max(0.25, w / Math.max(1, h));
  const fov = a.fov ?? 38;
  const dist = Math.max(1.8, s.camDist ?? a.camDist ?? 5.0);
  const az = ((s.orbitDeg ?? a.orbitDeg ?? 34) * Math.PI) / 180;
  const el = ((s.elevDeg ?? a.elevDeg ?? 24) * Math.PI) / 180;
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.1, 100);
  cam.position.set(
    dist * Math.cos(el) * Math.sin(az),
    dist * Math.sin(el),
    dist * Math.cos(el) * Math.cos(az),
  );
  cam.lookAt(0, a.lookY ?? 0, 0);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return cam;
}

function projectVec(vec3, cam, w, h) {
  const v = vec3.clone().project(cam);
  return {
    x: (v.x * 0.5 + 0.5) * w,
    y: (-v.y * 0.5 + 0.5) * h,
    z: v.z,
  };
}

const clampZ = (v, lim) => Math.max(-lim * 0.85, Math.min(lim * 0.85, v));

function sliceContour3D(a, s) {
  const hasCut = s.cut != null || s.sliceY != null || a.slice != null;
  if (!hasCut) return null;
  const shape = a.shape ?? 'cube';
  const r = a.radius ?? 1.05;
  const ht = a.height ?? 2.1;
  const tilt = ((s.sliceTiltDeg ?? a.sliceTiltDeg ?? 0) * Math.PI) / 180;
  const normal = new THREE.Vector3(0, -Math.cos(tilt), Math.sin(tilt)).normalize();
  const offset = s.sliceY ?? (s.cut != null ? (0.85 - s.cut * 1.7) : (a.slice ?? 0));
  const plane = new THREE.Plane(normal, offset);

  // Sample clean cross-section ring points on plane for SVG highlight + fallback visibility
  const pts = [];
  const N = 48;
  if (shape === 'cone') {
    // Parametric intersection with tilted plane in cone space: y from -ht/2 .. ht/2
    const tanA = (r * 0.96) / ht;
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2;
      // Solve n . (rad*cos th, y, rad*sin th) + offset = 0 where rad = (ht/2 - y)*tanA
      const denom = -Math.cos(tilt) + Math.sin(tilt) * Math.sin(th) * (-tanA);
      const num = offset + Math.sin(tilt) * Math.sin(th) * (ht / 2) * tanA;
      if (Math.abs(denom) < 0.08) continue;
      const y = -num / denom;
      if (y < -ht / 2 || y > ht / 2) continue;
      const rad = (ht / 2 - y) * tanA;
      pts.push(new THREE.Vector3(rad * Math.cos(th), y, rad * Math.sin(th)));
    }
  } else if (shape === 'cylinder') {
    const cr = r * 0.88;
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2;
      const z = cr * Math.sin(th);
      const y = (offset + Math.sin(tilt) * z) / Math.max(0.15, Math.cos(tilt));
      if (Math.abs(y) <= ht / 2) pts.push(new THREE.Vector3(cr * Math.cos(th), y, z));
    }
  } else if (shape === 'sphere') {
    const y0 = offset / Math.max(0.2, Math.cos(tilt));
    const rr = Math.sqrt(Math.max(0, r * r - y0 * y0));
    if (rr > 0.05) {
      for (let i = 0; i <= N; i++) {
        const th = (i / N) * Math.PI * 2;
        const p = new THREE.Vector3(rr * Math.cos(th), 0, rr * Math.sin(th));
        p.applyAxisAngle(new THREE.Vector3(1, 0, 0), tilt);
        p.addScaledVector(normal, -offset);
        pts.push(p);
      }
    }
  } else if (shape === 'cube') {
    const hr = r * 0.825;
    const y0 = Math.max(-hr, Math.min(hr, offset));
    pts.push(
      new THREE.Vector3(-hr, y0, -hr),
      new THREE.Vector3(hr, y0, -hr),
      new THREE.Vector3(hr, y0, hr),
      new THREE.Vector3(-hr, y0, hr),
      new THREE.Vector3(-hr, y0, -hr),
    );
  } else if (shape === 'paraboloid' || shape === 'hill') {
    const span = a.span ?? 1.55;
    const zCut = Math.abs(Math.sin(tilt)) > 0.5 ? clampZ(offset, span) : 0;
    for (let i = 0; i <= N; i++) {
      const x = -span + (2 * span * i) / N;
      pts.push(new THREE.Vector3(x, evalSurface(shape, x, zCut), zCut));
    }
  }
  return { plane, normal, offset, tilt, pts, openPath: shape === 'paraboloid' || shape === 'hill' };
}

function buildThreeScene(a, s, objColor, accentColor) {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8e2d5, 1.45));
  const key = new THREE.DirectionalLight(0xfffdf8, 1.15);
  key.position.set(4.5, 7, 5.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xe0e8ff, 0.55);
  rim.position.set(-5, 2.5, -4);
  scene.add(rim);

  const reveal = Math.max(0.05, Math.min(1, s.reveal ?? 1));
  const spinY = ((s.spinDeg ?? 0) * Math.PI) / 180;
  const group = new THREE.Group();
  group.scale.setScalar(reveal);
  group.rotation.y = spinY;
  scene.add(group);

  const slice = sliceContour3D(a, s);
  const clippingPlanes = slice ? [slice.plane] : [];
  const { geom, solid } = buildBaseGeometry(a);

  if (geom) {
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(objColor),
      roughness: 0.52,
      metalness: 0.04,
      side: THREE.DoubleSide,
      clippingPlanes,
      clipShadows: false,
      transparent: a.opacity != null,
      opacity: a.opacity ?? 0.94,
    });
    const mesh = new THREE.Mesh(geom, mat);
    group.add(mesh);

    if (solid) {
      const edges = new THREE.EdgesGeometry(geom, 24);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x1a1a1a, transparent: true, opacity: 0.72 });
      group.add(new THREE.LineSegments(edges, lineMat));
    } else {
      const wire = new THREE.WireframeGeometry(geom);
      const wMat = new THREE.LineBasicMaterial({ color: 0x1a1a1a, transparent: true, opacity: 0.24 });
      group.add(new THREE.LineSegments(wire, wMat));
    }
  }

  // Highlighted slice plane indicator & cut contour (TubeGeometry + glass edge frame for crisp WebGL contrast)
  if (slice) {
    const planeGeom = new THREE.PlaneGeometry(3.0, 3.0);
    planeGeom.rotateX(-Math.PI / 2);
    planeGeom.rotateX(slice.tilt);
    const pMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(accentColor),
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const pMesh = new THREE.Mesh(planeGeom, pMat);
    pMesh.position.addScaledVector(slice.normal, -slice.offset);
    group.add(pMesh);

    const pEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(planeGeom),
      new THREE.LineBasicMaterial({ color: new THREE.Color(accentColor), transparent: true, opacity: 0.72 }),
    );
    pEdge.position.copy(pMesh.position);
    group.add(pEdge);

    if (slice.pts.length >= 3) {
      const curve = new THREE.CatmullRomCurve3(slice.pts, !slice.openPath);
      const cGeom = new THREE.TubeGeometry(curve, Math.max(48, slice.pts.length), 0.04, 8, !slice.openPath);
      const cMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(accentColor),
        depthTest: false,
        transparent: true,
        opacity: 0.98,
      });
      const cMesh = new THREE.Mesh(cGeom, cMat);
      cMesh.renderOrder = 20;
      group.add(cMesh);
    }
  }

  // Optional 3D axes
  if (a.showAxes !== false) {
    const axisLen = a.axisLen ?? 2.05;
    const axPts = [
      [new THREE.Vector3(-axisLen, 0, 0), new THREE.Vector3(axisLen, 0, 0)],
      [new THREE.Vector3(0, -axisLen * 0.7, 0), new THREE.Vector3(0, axisLen * 0.9, 0)],
      [new THREE.Vector3(0, 0, -axisLen), new THREE.Vector3(0, 0, axisLen)],
    ];
    for (const [p0, p1] of axPts) {
      const ag = new THREE.BufferGeometry().setFromPoints([p0, p1]);
      scene.add(new THREE.Line(ag, new THREE.LineBasicMaterial({ color: 0x7a7873, transparent: true, opacity: 0.65 })));
    }
  }

  // Optional 3D vectors (supports live linear transform interpolation via vec.to2 + s.matrixT)
  const vScale = Math.max(0.05, Math.min(1, s.vectorScale ?? 1));
  const matrixT = Math.max(0, Math.min(1, s.matrixT ?? 0));
  const sceneVectors = a.vectors?.length
    ? a.vectors
    : a.shape === 'vectors'
      ? [
          { from: [0, 0, 0], to: [1.35, 0, 0], color: 'teal' },
          { from: [1.35, 0, 0], to: [1.35, 1.5, 0], color: 'teal' },
          { from: [0, 0, 0], to: [1.35, 1.5, 0], color: 'gold', eigen: true },
        ]
      : [];
  for (const vec of sceneVectors) {
    const from = new THREE.Vector3(...(vec.from ?? [0, 0, 0]));
    const toA = new THREE.Vector3(...vec.to);
    const toB = vec.to2 ? new THREE.Vector3(...vec.to2) : toA;
    const target = toA.clone().lerp(toB, matrixT);
    const dir = target.clone().sub(from);
    const len = dir.length() * vScale;

    if (vec.to2 && matrixT > 0.04) {
      const ghostGeom = new THREE.BufferGeometry().setFromPoints([from, toA]);
      group.add(new THREE.Line(ghostGeom, new THREE.LineBasicMaterial({ color: 0x7a7873, transparent: true, opacity: 0.42 })));
    }
    if (len > 0.02) {
      const hex = new THREE.Color(resolveHex(vec.color, accentColor)).getHex();
      const headLen = vec.eigen ? Math.min(0.38, len * 0.28) : Math.min(0.30, len * 0.24);
      const headWid = vec.eigen ? 0.21 : 0.15;
      const arrow = new THREE.ArrowHelper(dir.normalize(), from, len, hex, headLen, headWid);
      group.add(arrow);
      if (vec.eigen) {
        const railGeom = new THREE.BufferGeometry().setFromPoints([
          toA.clone().multiplyScalar(-1.6),
          toA.clone().multiplyScalar(2.1),
        ]);
        group.add(new THREE.Line(railGeom, new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.38 })));
      }
    }
  }

  // Optional surface probe point
  if (s.xProbe != null || s.yProbe != null) {
    const px = Number(s.xProbe ?? 0);
    const pz = Number(s.yProbe ?? 0);
    const py = evalSurface(a.shape ?? 'paraboloid', px, pz);
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfaf7f2 }),
    );
    halo.position.set(px, py + 0.08, pz);
    group.add(halo);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 16, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(accentColor), depthTest: false }),
    );
    dot.renderOrder = 22;
    dot.position.set(px, py + 0.08, pz);
    group.add(dot);
  }

  return scene;
}

export function Scene3D({ a = {}, s = {}, w = 800, h = 600 }) {
  return a.shape === 'paperFold' ? <PaperFold {...{a,s,w,h}} /> : <WebGLScene {...{a,s,w,h}} />;
}

function WebGLScene({ a, s, w, h }) {
  const canvasRef = useRef(null);
  const [hasWebGL, setHasWebGL] = useState(false);

  const objColor = resolveHex(a.color ?? 'teal', theme.teal);
  const accentColor = resolveHex(a.sliceColor ?? 'gold', theme.gold);
  const hasCaption = Boolean(s.sliceLabel ?? a.label);
  const h3d = hasCaption ? Math.max(140, h - 76) : h;
  const cam = makeCamera(w, h3d, s, a);
  const spinY = ((s.spinDeg ?? 0) * Math.PI) / 180;
  const reveal = Math.max(0.05, Math.min(1, s.reveal ?? 1));

  useIsoLayoutEffect(() => {
    const target = canvasRef.current;
    if (!target) return;
    const gl = getSharedRenderer(w, h3d);
    if (!gl) {
      setHasWebGL(false);
      return;
    }
    try {
      const scene = buildThreeScene(a, s, objColor, accentColor);
      gl.renderer.clear();
      gl.renderer.render(scene, cam);
      const ctx = target.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, target.width, target.height);
        ctx.drawImage(gl.canvas, 0, 0, target.width, target.height);
        setHasWebGL(true);
      }
    } catch {
      setHasWebGL(false);
    }
  });

  // Compute crisp 2D projected overlay geometry (cross-section ring, axes, fallback wireframe, phone-readable 36px+ labels)
  const proj = (vec, rotated = true) => {
    const v = vec.clone().multiplyScalar(reveal);
    if (rotated) v.applyAxisAngle(new THREE.Vector3(0, 1, 0), spinY);
    return projectVec(v, cam, w, h3d);
  };

  const slice = sliceContour3D(a, s);
  const slicePath =
    slice && slice.pts.length >= 2
      ? slice.pts.map((p, i) => {
          const q = proj(p, true);
          return `${i === 0 ? 'M' : 'L'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
        }).join(' ') + (slice.openPath || a.shape === 'cube' ? '' : ' Z')
      : '';

  // SSR / no-WebGL crisp vector fallback edges from actual Three.js geometry so tests + legibility scan always inspect real bounds
  const fallbackEdges = [];
  if (!hasWebGL) {
    const { geom, solid } = buildBaseGeometry(a);
    if (geom) {
      const eGeom = solid ? new THREE.EdgesGeometry(geom, 24) : new THREE.WireframeGeometry(geom);
      const pos = eGeom.attributes.position;
      const step = solid ? 2 : 6;
      for (let i = 0; i + 1 < pos.count; i += step) {
        const p0 = proj(new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)), true);
        const p1 = proj(new THREE.Vector3(pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)), true);
        fallbackEdges.push([p0, p1]);
      }
    }
  }

  const axisLen = a.axisLen ?? 2.05;
  const isSurf = ['paraboloid', 'saddle', 'hill', 'sinewave', 'plane'].includes(a.shape ?? 'cube');
  const axLbls = a.axisLabels ?? (isSurf ? ['x', 'z', 'y'] : ['x', 'y', 'z']);
  const axes2d = a.showAxes === false ? [] : [
    { key: axLbls[0], p0: projectVec(new THREE.Vector3(-axisLen, 0, 0), cam, w, h3d), p1: projectVec(new THREE.Vector3(axisLen, 0, 0), cam, w, h3d) },
    { key: axLbls[1], p0: projectVec(new THREE.Vector3(0, -axisLen * 0.7, 0), cam, w, h3d), p1: projectVec(new THREE.Vector3(0, axisLen * 0.9, 0), cam, w, h3d) },
    { key: axLbls[2], p0: projectVec(new THREE.Vector3(0, 0, -axisLen), cam, w, h3d), p1: projectVec(new THREE.Vector3(0, 0, axisLen), cam, w, h3d) },
  ];

  const labelFs = Math.max(FLOORS.minLabel, 44);

  return (
    <g data-scene3d={a.shape ?? 'cube'}>
      {typeof document !== 'undefined' && (
        <foreignObject x={0} y={0} width={w} height={h3d} style={{ pointerEvents: 'none' }}>
          <canvas
            ref={canvasRef}
            width={Math.max(64, Math.round(w))}
            height={Math.max(64, Math.round(h3d))}
            style={{ width: '100%', height: '100%', display: 'block' }}
          />
        </foreignObject>
      )}

      {/* Fallback vector wireframe when WebGL context is absent (SSR / headless Node inspection) */}
      {!hasWebGL && (
        <g>
          {axes2d.map((ax) => (
            <line
              key={ax.key}
              x1={ax.p0.x}
              y1={ax.p0.y}
              x2={ax.p1.x}
              y2={ax.p1.y}
              stroke={theme.muted}
              strokeWidth={4}
              opacity={0.55}
            />
          ))}
          {fallbackEdges.map(([p0, p1], i) => (
            <line
              key={i}
              x1={p0.x}
              y1={p0.y}
              x2={p1.x}
              y2={p1.y}
              stroke={objColor}
              strokeWidth={4}
              strokeLinecap="round"
              opacity={0.82}
            />
          ))}
        </g>
      )}

      {/* Bold SVG vector arrows for phone legibility when shape === 'vectors' lacks explicit vectors */}
      {a.shape === 'vectors' && !(a.vectors?.length) && (() => {
        const defaultVecs = [
          { from: [0, 0, 0], to: [1.35, 0, 0], col: resolveHex('teal', accentColor), w: 8 },
          { from: [1.35, 0, 0], to: [1.35, 1.5, 0], col: resolveHex('teal', accentColor), w: 8 },
          { from: [0, 0, 0], to: [1.35, 1.5, 0], col: theme.gold ?? '#E75E2E', w: 12 },
        ];
        const cardStroke = theme.isLight ? '#1A1A1A' : '#F4F6FB';
        const cardFill = theme.isLight ? '#F3F0E8' : '#0c1223';
        return (
          <g>
            <rect x={16} y={16} width={w - 32} height={h3d - 32} rx={26} fill={cardFill} stroke={cardStroke} strokeWidth={5} />
            {axes2d.map((ax) => (
              <line key={`vax-${ax.key}`} x1={ax.p0.x} y1={ax.p0.y} x2={ax.p1.x} y2={ax.p1.y} stroke={theme.isLight ? '#7A7873' : '#8FA2C2'} strokeWidth={4} opacity={0.75} />
            ))}
            {defaultVecs.map((vc, idx) => {
              const p0 = proj(new THREE.Vector3(...vc.from), true);
              const p1 = proj(new THREE.Vector3(...vc.to), true);
              const dx = p1.x - p0.x;
              const dy = p1.y - p0.y;
              const ln = Math.max(1, Math.hypot(dx, dy));
              const ux = dx / ln;
              const uy = dy / ln;
              const ah = vc.w * 2.1;
              const aw = vc.w * 1.15;
              const bx = p1.x - ux * ah;
              const by = p1.y - uy * ah;
              return (
                <g key={idx}>
                  <line x1={p0.x} y1={p0.y} x2={bx} y2={by} stroke={vc.col} strokeWidth={vc.w} strokeLinecap="round" />
                  <polygon points={`${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${(bx - uy * aw).toFixed(1)},${(by + ux * aw).toFixed(1)} ${(bx + uy * aw).toFixed(1)},${(by - ux * aw).toFixed(1)}`} fill={vc.col} />
                </g>
              );
            })}
          </g>
        );
      })()}

      {/* Crisp phone-readable cross-section outline */}
      {slicePath && (
        <path
          d={slicePath}
          fill={slice?.openPath ? 'none' : accentColor}
          fillOpacity={0.14}
          stroke={theme.goldText}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      )}

      {/* Axis labels projected to 2D at >= 36px */}
      {axes2d.map((ax) => (
        <text
          key={`lbl-${ax.key}`}
          data-role="label"
          x={Math.max(22, Math.min(w - 22, ax.p1.x + (ax.p1.x >= w / 2 ? 18 : -18)))}
          y={Math.max(42, Math.min(h3d - 10, ax.p1.y + 10))}
          textAnchor="middle"
          fontFamily={FONTS.display}
          fontWeight="700"
          fontStyle="italic"
          fontSize={labelFs}
          fill={theme.muted}
        >
          {ax.key.toLowerCase()}
        </text>
      ))}

      {/* Custom 3D callout labels at >= 36px */}
      {(a.labels ?? []).map((lbl, idx) => {
        const pt = proj(new THREE.Vector3(...(lbl.pos ?? [0, 1.3, 0])), lbl.rotate !== false);
        return (
          <text
            key={idx}
            data-role="label"
            x={pt.x}
            y={pt.y}
            textAnchor="middle"
            fontFamily={FONTS.display}
            fontWeight="700"
            fontSize={labelFs}
            fill={resolveHex(lbl.color ?? 'ink', theme.ink)}
          >
            {lbl.text}
          </text>
        );
      })}

      {/* Cross-section / surface caption in open editorial typography (>= 38px) */}
      {(s.sliceLabel ?? a.label) && (
        <text
          data-role="label"
          x={w / 2}
          y={h - 28}
          textAnchor="middle"
          fontFamily={FONTS.display}
          fontWeight="700"
          fontSize={labelFs}
          fill={theme.ink}
        >
          {s.sliceLabel ?? a.label}
        </text>
      )}
    </g>
  );
}
