// A modern fastback sedan, built from lofted surfaces instead of boxes.
// Units are metres. +Z is the nose, +X is the car's left, Y is up, the ground is y = 0.
import * as THREE from "three";
import { metal, mesh, box, cylX, cylY, cylZ, extrude, surface, ribbon, smooth, TAU } from "../scene/models";

export const PAINT = 0x5b6067; // glossy black, like the reference photo
export const HALF_LENGTH = 2.45;
export const WHEEL_Z = 1.45;
export const WHEEL_R = 0.36;

const N = 5; // body cross-section squareness
const BELT = 0.93;

// ---------------------------------------------------------------- silhouette
const TOP_KEYS = [
  [-2.45, 0.66], [-2.43, 1.0], [-2.25, 1.07], [-1.65, 1.06], [-1.45, 1.1], [-0.9, 1.4], [-0.1, 1.41],
  [0.5, 1.05], [0.8, 1.0], [1.5, 0.94], [2.15, 0.87], [2.4, 0.78], [2.45, 0.55],
];
// Sharp-cornered profile, rounded just a little (Chaikin) so the creases stay crisp.
const chaikin = (pts, n) => {
  for (let k = 0; k < n; k++) {
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    out.push(pts[pts.length - 1]);
    pts = out;
  }
  return pts;
};
const topCurve = chaikin(TOP_KEYS, 3).map(([x, y]) => new THREE.Vector2(x, y));

export function ytop(z) {
  const c = Math.min(HALF_LENGTH, Math.max(-HALF_LENGTH, z));
  let lo = 0;
  let hi = topCurve.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (topCurve[mid].x < c) lo = mid; else hi = mid;
  }
  const a = topCurve[lo];
  const b = topCurve[hi];
  const t = b.x === a.x ? 0 : (c - a.x) / (b.x - a.x);
  return a.y + (b.y - a.y) * Math.min(1, Math.max(0, t));
}
const ybot = (z) => 0.2 + 0.13 * smooth(1.85, 2.45, Math.abs(z));
const halfWidth = (z) => {
  const u = Math.abs(z) / HALF_LENGTH;
  const plan = Math.max(0, 1 - u ** 7) ** 0.42;
  return 0.97 * plan * (1 - 0.045 * smooth(1.3, 2.45, z)) * (1 + 0.035 * smooth(-0.6, -1.7, z) * (1 - smooth(-2.0, -2.45, z)));
};
const cabin = (z) => smooth(0, 0.35, ytop(z) - BELT);

/** Half-width of the body at height y (the cross-section, including the tumblehome). */
export function widthAt(z, y) {
  const lo = ybot(z);
  const hi = ytop(z);
  const mid = (lo + hi) / 2;
  const hh = (hi - lo) / 2;
  const Y = (y - mid) / hh;
  if (Math.abs(Y) >= 1) return 0;
  const x = halfWidth(z) * (1 - Math.abs(Y) ** N) ** (1 / N);
  return x * (1 - 0.2 * cabin(z) * smooth(BELT - 0.05, Math.max(hi, BELT + 0.1), y));
}
const inside = (x, y, z) => y > ybot(z) && y < ytop(z) && Math.abs(x) <= widthAt(z, y);

/** Where the nose surface is at (x, y), and the sideways lean of the surface there. */
export function noseAt(x, y) {
  let z = HALF_LENGTH;
  while (z > -HALF_LENGTH && !inside(x, y, z)) z -= 0.004;
  const dz = (zAt(x + 0.03, y, 1) - zAt(x - 0.03, y, 1)) / 0.06;
  return { z, yaw: -Math.atan(dz) };
}
export function tailAt(x, y) {
  let z = -HALF_LENGTH;
  while (z < HALF_LENGTH && !inside(x, y, z)) z += 0.004;
  const dz = (zAt(x + 0.03, y, -1) - zAt(x - 0.03, y, -1)) / 0.06;
  return { z, yaw: Math.PI - Math.atan(dz) };
}
function zAt(x, y, dir) {
  if (dir > 0) {
    let z = HALF_LENGTH;
    while (z > -HALF_LENGTH && !inside(x, y, z)) z -= 0.004;
    return z;
  }
  let z = -HALF_LENGTH;
  while (z < HALF_LENGTH && !inside(x, y, z)) z += 0.004;
  return z;
}

// ---------------------------------------------------------------- body shell
const sgnPow = (v, p) => Math.sign(v) * Math.abs(v) ** p;
const HOOD_FROM = 0.88;
const HOOD_TO = 2.1;
const xcut = (z) => 0.66 * halfWidth(z);

function buildShell() {
  const NA = 220;
  const NZ = 560;
  const pos = new Float32Array((NA + 1) * (NZ + 1) * 3);
  const meta = []; // cosα, sinα per vertex
  let k = 0;
  for (let j = 0; j <= NZ; j++) {
    const z = -HALF_LENGTH + (j / NZ) * 2 * HALF_LENGTH;
    const lo = ybot(z);
    const hi = ytop(z);
    const mid = (lo + hi) / 2;
    const hh = (hi - lo) / 2;
    const w = halfWidth(z);
    const c = cabin(z);
    for (let i = 0; i <= NA; i++) {
      const a = -Math.PI / 2 + (i / NA) * TAU;
      const cs = Math.cos(a);
      const sn = Math.sin(a);
      const y = mid + hh * sgnPow(sn, 2 / N);
      let x = w * sgnPow(cs, 2 / N);
      x *= 1 - 0.2 * c * smooth(BELT - 0.05, Math.max(hi, BELT + 0.1), y);
      pos[k++] = x;
      pos[k++] = y;
      pos[k++] = z;
      meta.push(cs, sn);
    }
  }
  const paintIdx = [];
  const glassIdx = [];
  const at = (i, j) => j * (NA + 1) + i;
  for (let j = 0; j < NZ; j++) {
    for (let i = 0; i < NA; i++) {
      const v = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)];
      let cx = 0, cy = 0, cz = 0, cs = 0, sn = 0;
      for (const n of v) {
        cx += pos[n * 3]; cy += pos[n * 3 + 1]; cz += pos[n * 3 + 2];
        cs += meta[n * 2]; sn += meta[n * 2 + 1];
      }
      cx /= 4; cy /= 4; cz /= 4; cs /= 4; sn /= 4;
      const ax = Math.abs(cx);
      // Opening over the engine bay (the bonnet covers it).
      if (cz > HOOD_FROM && cz < HOOD_TO && sn > 0.25 && ax < xcut(cz)) continue;
      // Wheel arches.
      if (ax > 0.5 * halfWidth(cz) && sn < 0.6) {
        let inArch = false;
        for (const zw of [WHEEL_Z, -WHEEL_Z]) inArch = inArch || (cy - WHEEL_R) ** 2 + (cz - zw) ** 2 < 0.46 ** 2;
        if (inArch) continue;
      }
      // Glass: windscreen, rear screen and side windows. Pillars and the roof stay paint.
      let glass = false;
      if (cabin(cz) > 0.5 && cy > BELT + 0.06) {
        const topward = Math.abs(cs) < 0.52 && sn > 0;
        const sideward = Math.abs(cs) > 0.68;
        if (topward) glass = (cz > -0.05 && cz < 0.6) || (cz > -1.5 && cz < -0.93);
        else if (sideward) glass = cz > -1.35 && cz < 0.35 && !(cz > -0.82 && cz < -0.68);
      }
      (glass ? glassIdx : paintIdx).push(v[0], v[2], v[1], v[1], v[2], v[3]);
    }
  }
  const make = (idx) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  return { paint: make(paintIdx), glass: make(glassIdx) };
}

// ---------------------------------------------------------------- bonnet
function buildBonnetPanel(paint) {
  const g = new THREE.Group();
  const z0 = HOOD_FROM - 0.04;
  const z1 = 2.2;
  const y0 = ytop(z0);
  g.position.set(0, y0, z0); // the hinge
  const wid = (z) => xcut(z) + 0.035;
  const height = (u, z) => {
    const ridge = 0.026 * Math.exp(-(((Math.abs(u) - 0.42) / 0.16) ** 2)) * Math.sin(Math.PI * Math.min(1, Math.max(0, (z - z0) / (z1 - z0))));
    return ytop(z) + 0.014 - 0.03 * u * u + ridge - y0;
  };
  const top = surface(60, 120, (u, t) => {
    const z = z0 + t * (z1 - z0);
    return [u * wid(z), height(u, z), z - z0];
  });
  mesh(g, top, paint);
  const liner = metal(0x050607, 0.7, 0.3);
  liner.side = THREE.DoubleSide;
  mesh(g, surface(20, 40, (u, t) => {
    const z = z0 + t * (z1 - z0);
    return [u * (wid(z) - 0.04), height(u, z) - 0.035, z - z0];
  }), liner);
  const edge = (fn) => Array.from({ length: 41 }, (_, i) => fn(i / 40));
  const lip = paint.clone();
  const point = (u, t, drop = 0) => {
    const z = z0 + t * (z1 - z0);
    return [u * wid(z), height(u, z) - drop, z - z0];
  };
  for (const side of [-1, 1]) mesh(g, ribbon(edge((t) => point(side, t)), edge((t) => point(side, t, 0.035))), lip);
  mesh(g, ribbon(edge((s) => point(-1 + 2 * s, 1)), edge((s) => point(-1 + 2 * s, 1, 0.035))), lip);
  for (const t of [0.3, 0.6, 0.88]) {
    const z = z0 + t * (z1 - z0);
    box(g, [wid(z) * 1.8, 0.02, 0.04], metal(0x15171a, 0.6, 0.4), [0, height(0, z) - 0.05, z - z0]);
  }
  return g;
}

// ---------------------------------------------------------------- wheels
export function buildWheel(side) {
  const g = new THREE.Group();
  const rubber = metal(0x0b0c0e, 0.85, 0.05);
  const alloy = metal(0x0d0e10, 0.38, 0.85);
  const o = side; // +1: outward is +x
  mesh(g, cylX(WHEEL_R, 0.24, 56), rubber);
  mesh(g, new THREE.TorusGeometry(WHEEL_R - 0.03, 0.04, 14, 56).rotateY(Math.PI / 2), rubber, [o * 0.115, 0, 0]);
  mesh(g, cylX(0.245, 0.03, 48), alloy, [o * 0.115, 0, 0]);
  const spoke = new THREE.BoxGeometry(0.026, 0.23, 0.05).translate(0, 0.135, 0);
  for (let i = 0; i < 5; i++) {
    for (const split of [-0.13, 0.13]) {
      const s = mesh(g, spoke, alloy, [o * 0.12, 0, 0]);
      s.rotation.x = (i / 5) * TAU + split;
    }
  }
  mesh(g, cylX(0.06, 0.05, 24), metal(0x15181c, 0.3), [o * 0.125, 0, 0]);
  mesh(g, new THREE.TorusGeometry(0.065, 0.008, 8, 28).rotateY(Math.PI / 2), metal(0xe8edf1, 0.3, 0.6), [o * 0.15, 0, 0]);
  mesh(g, cylX(0.2, 0.025, 40), metal(0x9aa2a9, 0.35), [-o * 0.02, 0, 0]); // brake disc
  box(g, [0.07, 0.17, 0.11], metal(0xb3121e, 0.3, 0.5), [-o * 0.0, 0.17, 0.06]); // caliper
  return g;
}

// ---------------------------------------------------------------- interior
function buildInterior() {
  const g = new THREE.Group();
  const seat = metal(0x2a2d32, 0.6, 0.15);
  const dark = metal(0x0c0d10, 0.5, 0.3);
  box(g, [1.7, 0.1, 0.4], dark, [0, 0.92, 0.38]); // dashboard
  box(g, [0.45, 0.28, 0.03], metal(0x6fd6ff, 0.2, 0.2), [0, 1.0, 0.22]); // screen
  const wheel = mesh(g, new THREE.TorusGeometry(0.17, 0.022, 12, 36), dark, [0.38, 0.98, 0.12]);
  wheel.rotation.x = -1.0;
  box(g, [0.18, 0.2, 1.1], dark, [0, 0.5, -0.45]); // centre console
  for (const [z, back] of [[-0.25, -0.62], [-1.2, -1.55]]) {
    for (const x of [-0.4, 0.4]) {
      box(g, [0.46, 0.1, 0.5], seat, [x, 0.46, z]);
      box(g, [0.46, 0.55, 0.1], seat, [x, 0.8, back]).rotation.x = -0.14;
      box(g, [0.24, 0.16, 0.08], seat, [x, 1.2, back - 0.03]);
    }
  }
  box(g, [1.6, 0.04, 1.6], metal(0x15171a, 0.8, 0.1), [0, 0.3, -0.6]); // floor carpet
  return g;
}

// ---------------------------------------------------------------- the car
export function buildCar() {
  const car = new THREE.Group();
  const materials = [];
  const track = (m) => { materials.push(m); return m; };

  const paint = track(new THREE.MeshPhysicalMaterial({ color: PAINT, roughness: 0.42, metalness: 0.6, clearcoat: 0.5, clearcoatRoughness: 0.3, side: THREE.DoubleSide }));
  const glassMat = track(new THREE.MeshPhysicalMaterial({ color: 0x0b1620, roughness: 0.04, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }));
  glassMat.userData.base = 0.32;
  const trim = track(metal(0x050607, 0.5, 0.3));
  const chrome = track(metal(0xc9d0d6, 0.2, 1));
  const darkChrome = track(metal(0x2a2e33, 0.25, 1));

  const shell = buildShell();
  const bodyGroup = new THREE.Group();
  car.add(bodyGroup);
  mesh(bodyGroup, shell.paint, paint);
  mesh(bodyGroup, shell.glass, glassMat).renderOrder = 2;

  // Wheel arch liners.
  const liner = track(metal(0x050607, 0.9, 0.1));
  liner.side = THREE.DoubleSide;
  for (const x of [-0.76, 0.76]) {
    for (const z of [WHEEL_Z, -WHEEL_Z]) {
      mesh(bodyGroup, new THREE.CylinderGeometry(0.43, 0.43, 0.3, 36, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), liner, [x * 0.9, WHEEL_R, z]);
    }
  }

  // Bay: floor, bulkhead, strut towers.
  const floor = box(bodyGroup, [1.24, 0.03, 1.24], trim, [0, 0.3, 1.5]);
  floor.castShadow = false;
  box(bodyGroup, [1.34, 0.7, 0.05], trim, [0, 0.64, 0.86]);
  for (const x of [-0.5, 0.5]) {
    mesh(bodyGroup, cylY(0.09, 0.45, 24), track(metal(0x141619, 0.5, 0.6)), [x, 0.55, 1.15]);
    mesh(bodyGroup, cylY(0.075, 0.02, 24), chrome, [x, 0.79, 1.15]);
  }

  // Bonnet (hinged).
  const bonnet = buildBonnetPanel(paint);
  car.add(bonnet);

  // Front end details.
  const dull = track(metal(0x0a0b0d, 0.6, 0.3));
  const strip = (x0, x1, y, h, mat, count) => {
    for (let i = 0; i < count; i++) {
      const x = x0 + ((i + 0.5) / count) * (x1 - x0);
      const { z, yaw } = noseAt(x, y);
      const piece = box(bodyGroup, [(x1 - x0) / count + 0.004, h, 0.03], mat, [x, y, z + 0.004]);
      piece.rotation.y = yaw;
    }
  };
  strip(-0.42, 0.42, 0.44, 0.1, dull, 9); // lower intake
  strip(-0.42, 0.42, 0.5, 0.014, chrome, 9);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = side * (0.68 + i * 0.045);
      const { z, yaw } = noseAt(x, 0.36);
      box(bodyGroup, [0.012, 0.11, 0.04], chrome, [x, 0.36, z + 0.012]).rotation.y = yaw;
    }
  }
  strip(-0.6, 0.6, 0.27, 0.025, dull, 12); // splitter lip

  // Headlamps: twin round projector eyes with glowing halo rings (amber left, ice-blue right).
  const lampBody = track(new THREE.MeshPhysicalMaterial({ color: 0x050607, roughness: 0.08, metalness: 0.3, clearcoat: 1 }));
  for (const side of [-1, 1]) {
    const col = side < 0 ? 0xffb02e : 0xcdf2ff;
    const halo = track(new THREE.MeshBasicMaterial({ color: col }));
    const housing = new THREE.Shape();
    housing.moveTo(-0.16, -0.05); housing.lineTo(0.17, -0.035); housing.lineTo(0.19, 0.045); housing.quadraticCurveTo(0.05, 0.075, -0.15, 0.03); housing.closePath();
    const hx = side * 0.69;
    const { z, yaw } = noseAt(hx, 0.64);
    const lamp = new THREE.Group();
    lamp.position.set(hx, 0.64, z + 0.004);
    lamp.rotation.y = yaw;
    const hg = new THREE.Mesh(extrude(housing, 0.02, 0.004), lampBody);
    hg.scale.x = side;
    lamp.add(hg);
    for (const [dx, r] of [[0.09, 0.052], [-0.05, 0.04]]) {
      const ex = side * dx;
      mesh(lamp, new THREE.TorusGeometry(r, 0.008, 10, 40), halo, [ex, 0, 0.016]);
      mesh(lamp, cylZ(r * 0.82, 0.01, 28), track(metal(0x0a1218, 0.05, 0.9)), [ex, 0, 0.014]);
      mesh(lamp, new THREE.SphereGeometry(r * 0.35, 16, 12), track(metal(0x9fb8c8, 0.05, 1)), [ex, 0, 0.02]);
    }
    bodyGroup.add(lamp);
  }
  // Twin kidney-style grilles, chrome rimmed with dark slats.
  const kid = (inset) => {
    const q = new THREE.Shape();
    q.moveTo(0.012, -0.045 + inset); q.lineTo(0.2 - inset, -0.035 + inset); q.lineTo(0.205 - inset, 0.04 - inset); q.lineTo(0.012, 0.052 - inset); q.closePath();
    return q;
  };
  for (const side of [-1, 1]) {
    const gx = side * 0.0;
    const { z, yaw } = noseAt(side * 0.11, 0.6);
    const g = new THREE.Group();
    g.position.set(gx, 0.6, z + 0.006);
    g.rotation.y = yaw * 0.0;
    g.scale.x = side;
    const rim = new THREE.Mesh(extrude(kid(0), 0.02, 0.004), chrome);
    g.add(rim);
    mesh(g, new THREE.ShapeGeometry(kid(0.012)), track(metal(0x030303, 0.9, 0.1)), [0, 0, 0.016]);
    for (let i = 0; i < 6; i++) box(g, [0.18, 0.006, 0.01], darkChrome, [0.11, -0.03 + i * 0.014, 0.018]);
    bodyGroup.add(g);
  }

  // Tail lamp bar and exhaust-less rear (it reads as an EV-style rear).
  const redGlow = new THREE.MeshBasicMaterial({ color: 0xff2230 });
  for (let i = 0; i < 14; i++) {
    const x = -0.78 + (i + 0.5) * (1.56 / 14);
    const { z, yaw } = tailAt(x, 0.84);
    box(bodyGroup, [0.115, 0.03, 0.02], redGlow, [x, 0.84, z - 0.006]).rotation.y = yaw;
  }
  for (const side of [-1, 1]) {
    const { z, yaw } = tailAt(side * 0.78, 0.8);
    const tl = box(bodyGroup, [0.2, 0.08, 0.02], redGlow, [side * 0.78, 0.8, z - 0.006]);
    tl.rotation.y = yaw;
  }
  strip(-0.3, 0.3, 0.5, 0.0001, dull, 1); // keeps the helper in use for the nose

  // Sides: shut lines, handles, skirts, mirrors, wipers, aerial.
  for (const side of [-1, 1]) {
    for (const z of [0.18, -0.75, -1.42]) {
      for (const y of [0.4, 0.6, 0.8]) {
        box(bodyGroup, [0.004, 0.2, 0.012], trim, [side * (widthAt(z, y) + 0.001), y, z]);
      }
    }
    for (const z of [-0.12, -1.0]) box(bodyGroup, [0.018, 0.03, 0.14], chrome, [side * (widthAt(z, 0.8) + 0.004), 0.8, z]);
    box(bodyGroup, [0.03, 0.05, 2.5], trim, [side * (widthAt(0, 0.28) + 0.002), 0.28, 0]);
    // Mirror.
    const mx = side * (widthAt(0.32, 0.95) + 0.02);
    box(bodyGroup, [0.1, 0.02, 0.03], trim, [mx + side * 0.04, 0.93, 0.32]);
    const housing = box(bodyGroup, [0.13, 0.085, 0.17], paint, [mx + side * 0.12, 0.98, 0.3]);
    housing.rotation.y = side * 0.1;
    box(bodyGroup, [0.012, 0.07, 0.14], track(metal(0x9fb4c4, 0.05, 1)), [mx + side * 0.05, 0.98, 0.3]);
  }
  for (const x of [-0.25, 0.3]) {
    const w = box(bodyGroup, [0.5, 0.008, 0.012], trim, [x, ytop(0.82) + 0.006, 0.82]);
    w.rotation.set(0.3, 0, 0.03);
  }
  box(bodyGroup, [0.03, 0.07, 0.12], trim, [0, ytop(-0.8) + 0.03, -0.8]); // aerial


  // ---- extra detail pack: grille, DRLs, trim, spoiler, diffuser, exhaust tips
  const gloss = track(new THREE.MeshPhysicalMaterial({ color: 0x020203, roughness: 0.15, metalness: 0.4, clearcoat: 1 }));
  // Honeycomb grille with chrome frame.
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 19; c++) {
      const x = -0.54 + c * 0.06 + (r % 2) * 0.03;
      if (Math.abs(x) > 0.55) continue;
      const y = 0.29 + r * 0.04;
      const { z, yaw } = noseAt(x, y);
      const cell = mesh(bodyGroup, cylZ(0.026, 0.02, 6), darkChrome, [x, y, z + 0.006]);
      cell.rotation.y = yaw;
    }
  }
  strip(-0.56, 0.56, 0.37, 0.01, chrome, 12);
  // DRL lines under each headlamp and fog lamp pods.
  for (const side of [-1, 1]) {
    const col = side < 0 ? 0xffc65a : 0xeaf8ff;
    const drl = new THREE.MeshBasicMaterial({ color: col });
    track(drl);
    const { z: fz, yaw: fy } = noseAt(side * 0.78, 0.34);
    const pod = new THREE.Group();
    pod.position.set(side * 0.78, 0.34, fz + 0.004);
    pod.rotation.y = fy;
    mesh(pod, cylZ(0.045, 0.016, 24), gloss);
    mesh(pod, new THREE.TorusGeometry(0.047, 0.006, 8, 24), chrome, [0, 0, 0.008]);
    bodyGroup.add(pod);
    // Side repeater and window chrome.
    const amber = track(new THREE.MeshBasicMaterial({ color: 0xff9a1a }));
    box(bodyGroup, [0.012, 0.014, 0.05], amber, [side * (widthAt(1.0, 0.62) + 0.004), 0.62, 1.0]);
    for (let z = -1.3; z < 0.75; z += 0.1) {
      box(bodyGroup, [0.008, 0.012, 0.11], chrome, [side * (widthAt(z, 1.0) + 0.002), 1.0, z]);
    }
    // Tail-end side marker and exhaust tips.
    for (const dx of [0.2, 0.36]) {
      const x = side * dx + side * 0.0;
      const { z } = tailAt(x, 0.27);
      mesh(bodyGroup, cylZ(0.046, 0.1, 24), chrome, [x, 0.27, z - 0.01]);
      mesh(bodyGroup, cylZ(0.034, 0.12, 24), gloss, [x, 0.27, z - 0.012]);
    }
    // Diffuser fins.
    for (let i = 0; i < 4; i++) {
      const x = side * (0.06 + i * 0.1) + (side > 0 ? 0.04 : -0.04) * 0;
      if (Math.abs(x) > 0.5) continue;
    }
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.1;
    const { z } = tailAt(x, 0.22);
    box(bodyGroup, [0.012, 0.08, 0.22], gloss, [x, 0.2, z + 0.05]);
  }
  { const { z } = tailAt(0, 0.34); box(bodyGroup, [1.1, 0.02, 0.1], gloss, [0, 0.31, z + 0.02]); }
  // Ducktail spoiler on the boot lid.
  { const zS = -2.3; const yS = ytop(zS);
    const sp = box(bodyGroup, [1.3, 0.018, 0.2], paint, [0, yS + 0.035, zS]); sp.rotation.x = -0.12;
    for (const x of [-0.65, 0.65]) box(bodyGroup, [0.015, 0.05, 0.2], paint, [x, yS + 0.02, zS]); }
  // Gloss-black side skirt blades and rear window trim.
  for (const side of [-1, 1]) {
    box(bodyGroup, [0.02, 0.03, 1.6], gloss, [side * (widthAt(-0.1, 0.22) + 0.012), 0.22, -0.1]);
  }

  // Number plates.
  const plate = track(metal(0xeceff2, 0.5, 0.1));
  { const { z } = noseAt(0, 0.4); box(bodyGroup, [0.26, 0.07, 0.01], plate, [0, 0.4, z + 0.02]); }
  { const { z } = tailAt(0, 0.62); box(bodyGroup, [0.26, 0.07, 0.01], plate, [0, 0.62, z - 0.012]); }

  // Interior (seen through the glass).
  const interior = buildInterior();
  interior.traverse((o) => { if (o.material) track(o.material); });
  car.add(interior);

  // Wheels.
  const wheels = [];
  for (const [x, z] of [[-0.78, WHEEL_Z], [0.78, WHEEL_Z], [-0.78, -WHEEL_Z], [0.78, -WHEEL_Z]]) {
    const w = buildWheel(Math.sign(x));
    w.position.set(x, WHEEL_R, z);
    w.traverse((o) => { if (o.material) track(o.material); });
    car.add(w);
    wheels.push(w);
  }

  car.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { group: car, bonnet, materials, wheels, body: bodyGroup, interior };
}

