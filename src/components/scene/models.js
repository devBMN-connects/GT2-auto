// A car front end: the body and a hinged bonnet (static), and the parts in the engine bay.
// Forward is +Z, up is +Y. Each build() draws around its own origin; MODELS places it.
import * as THREE from "three";

export const TAU = Math.PI * 2;
export const GREEN = 0x1fd673;

export const metal = (color, roughness = 0.3, metalness = 1) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function mesh(group, geometry, material, [x, y, z] = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  group.add(m);
  return m;
}

export const box = (group, [w, h, d], material, position) => mesh(group, new THREE.BoxGeometry(w, h, d), material, position);
/** Cylinders along Y (upright), X and Z. */
export const cylY = (r, h, seg = 32) => new THREE.CylinderGeometry(r, r, h, seg);
export const cylX = (r, h, seg = 32) => new THREE.CylinderGeometry(r, r, h, seg).rotateZ(Math.PI / 2);
export const cylZ = (r, h, seg = 32) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2);

export function extrude(shape, depth, bevel = 0.02) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 });
  return g.translate(0, 0, -depth / 2);
}

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ---- bonnet surface. t runs 0 (hinge) to 1 (nose); u runs -1 to 1 across the width.
const BONNET_LENGTH = 3.2;
const halfWidth = (t) => (1.62 - 0.2 * t * t) * (t > 0.93 ? 1 - 0.14 * ((t - 0.93) / 0.07) ** 2 : 1);
const slope = (t) => -0.2 * t ** 1.5 - 0.1 * smooth(0.9, 1, t); // the nose drops away
function bonnetHeight(u, t) {
  const crown = 0.05 * (1 - u * u);
  const ridge = 0.055 * Math.exp(-(((Math.abs(u) - 0.38) / 0.11) ** 2)) * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.08) / 0.86))); // twin power bulges
  const roll = -0.07 * Math.max(0, (Math.abs(u) - 0.82) / 0.18) ** 2;
  return slope(t) + 0.06 + crown + ridge + roll;
}

/** A surface from fn(u, t) -> [x, y, z], as a grid of triangles. */
export function surface(nu, nt, fn) {
  const positions = [];
  const indices = [];
  for (let j = 0; j <= nt; j++) {
    for (let i = 0; i <= nu; i++) positions.push(...fn((i / nu) * 2 - 1, j / nt));
  }
  for (let j = 0; j < nt; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      indices.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/** A strip joining two lines of points (the edge of a panel). */
export function ribbon(top, bottom) {
  const positions = [];
  const indices = [];
  top.forEach((p, i) => positions.push(...p, ...bottom[i]));
  for (let i = 0; i < top.length - 1; i++) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/** The bonnet. Its origin is the hinge line, so turning the group about X swings it open. */
export function buildBonnet() {
  const g = new THREE.Group();
  const NU = 72;
  const NT = 180;
  const point = (u, t, drop = 0) => [u * halfWidth(t), bonnetHeight(u, t) - drop, t * BONNET_LENGTH];

  // Top skin, with colour baked in: a green centre line and two sets of vent slats.
  const top = surface(NU, NT, (u, t) => point(u, t));
  const base = new THREE.Color(0x6e0a12);
  const accent = new THREE.Color(0xe8edf1);
  const slot = new THREE.Color(0x07090b);
  const colours = [];
  const pos = top.getAttribute("position");
  for (let k = 0; k < pos.count; k++) {
    const x = Math.abs(pos.getX(k));
    const z = pos.getZ(k) / BONNET_LENGTH;
    let c = base;
    if (x < 0.035 && z > 0.12) c = accent;
    else if (x > 0.5 && x < 0.78 && z > 0.5 && z < 0.74 && Math.floor((z - 0.5) / 0.024) % 2 === 0) c = slot;
    colours.push(c.r, c.g, c.b);
  }
  top.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide });
  mesh(g, top, skin);

  // Inner liner, edge strips and cross braces, seen when the bonnet is open.
  const liner = metal(0x0d0f12, 0.7, 0.3);
  liner.side = THREE.DoubleSide;
  mesh(g, surface(24, 40, (u, t) => [u * (halfWidth(t) - 0.06), slope(t) - 0.06, t * BONNET_LENGTH]), liner);
  const edge = (fn) => Array.from({ length: 61 }, (_, i) => fn(i / 60));
  const lip = metal(0x6e0a12, 0.4, 0.6);
  lip.side = THREE.DoubleSide;
  for (const side of [-1, 1]) {
    mesh(g, ribbon(edge((t) => point(side, t)), edge((t) => point(side, t, 0.07))), lip);
  }
  mesh(g, ribbon(edge((i) => point(-1 + 2 * i, 1)), edge((i) => point(-1 + 2 * i, 1, 0.07))), lip);
  for (const t of [0.22, 0.5, 0.78]) box(g, [halfWidth(t) * 1.7, 0.05, 0.08], metal(0x1a1d21, 0.5, 0.5), [0, slope(t) - 0.09, t * BONNET_LENGTH]);

  const steel = metal(0xb7bec4, 0.3);
  for (const x of [-1.2, 1.2]) {
    mesh(g, cylX(0.07, 0.34, 20), steel, [x, 0.0, 0.05]);
    box(g, [0.3, 0.05, 0.26], steel, [x, -0.03, 0.17]);
  }
  return g;
}

// A side panel drawn in profile (z along the car, y up), then given thickness across the car.
function sidePanel(thickness, material, group, x) {
  const s = new THREE.Shape();
  s.moveTo(-1.72, -1.05);
  s.lineTo(-1.72, 0.5);
  s.lineTo(0.2, 0.5);
  s.bezierCurveTo(0.9, 0.5, 1.4, 0.38, 1.84, 0.1);
  s.lineTo(1.9, -0.3);
  s.lineTo(1.7, -1.05);
  s.closePath();
  const geometry = extrude(s, thickness, 0.02).rotateY(-Math.PI / 2);
  return mesh(group, geometry, material, [x, 0, 0]);
}

/** Everything around the bay: floor, wings, strut towers, windscreen, mirrors, bumper, grille and lamps. */
export function buildBody() {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x6e0a12, roughness: 0.34, metalness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.12 });
  const trim = metal(0x0b0d10, 0.55, 0.4);
  const glass = metal(0x0a1620, 0.05, 0.9);
  const chrome = metal(0xb7bec4, 0.25);
  const accent = metal(0xe8edf1, 0.3, 0.6);

  box(g, [3.5, 0.12, 3.7], trim, [0, -1.05, 0]); // floor
  for (const x of [-1.72, 1.72]) sidePanel(0.14, paint, g, x + 0.07);
  box(g, [3.5, 1.6, 0.12], paint, [0, -0.25, -1.72]); // bulkhead
  box(g, [3.4, 0.14, 0.5], trim, [0, 0.45, -1.92]); // cowl

  // Windscreen, pillars and roof, so it reads as a whole car.
  const screen = box(g, [3.3, 1.4, 0.05], glass, [0, 0.91, -2.37]);
  screen.rotation.x = -0.95;
  for (const x of [-1.66, 1.66]) box(g, [0.12, 1.5, 0.12], paint, [x, 0.91, -2.37]).rotation.x = -0.95;

  // Door mirrors.
  for (const side of [-1, 1]) {
    box(g, [0.34, 0.05, 0.08], trim, [side * 1.9, 0.6, -2.0]);
    box(g, [0.14, 0.3, 0.42], paint, [side * 2.12, 0.7, -2.0]);
    box(g, [0.02, 0.24, 0.34], metal(0x9fb4c4, 0.05, 1), [side * 2.04, 0.7, -2.0]);
  }

  // Strut towers: round caps either side of the bay.
  for (const x of [-1.4]) {
    mesh(g, cylY(0.24, 1.15, 28), metal(0x23282e, 0.5, 0.6), [x, -0.42, -0.5]);
    mesh(g, cylY(0.2, 0.04, 28), chrome, [x, 0.17, -0.5]);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      mesh(g, cylY(0.025, 0.05, 8), metal(0x3a4046, 0.4, 0.8), [x + Math.cos(a) * 0.12, 0.2, -0.5 + Math.sin(a) * 0.12]);
    }
  }

  // Front end: panel, bumper, honeycomb grille, corner vents, intake, splitter.
  box(g, [3.5, 1.2, 0.1], trim, [0, -0.4, 1.68]);
  box(g, [3.5, 0.52, 0.22], paint, [0, -0.74, 1.78]);
  box(g, [1.5, 0.5, 0.06], trim, [0, -0.3, 1.8]);
  for (const [w, h, x, y] of [[1.56, 0.04, 0, -0.04], [1.56, 0.04, 0, -0.56], [0.04, 0.56, -0.78, -0.3], [0.04, 0.56, 0.78, -0.3]]) box(g, [w, h, 0.09], chrome, [x, y, 1.82]);
  const hex = cylZ(0.065, 0.04, 6);
  const hexMat = metal(0x6e767d, 0.35, 0.8);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 9; c++) mesh(g, hex, hexMat, [-0.64 + c * 0.16 + (r % 2) * 0.08, -0.46 + r * 0.14, 1.84]);
  }
  for (const side of [-1, 1]) {
    box(g, [0.5, 0.36, 0.05], trim, [side * 1.5, -0.74, 1.9]); // corner intakes
    for (let i = 0; i < 6; i++) box(g, [0.025, 0.3, 0.06], chrome, [side * (1.3 + i * 0.075), -0.74, 1.93]);
  }
  for (const side of [-1, 1]) mesh(g, cylZ(0.06, 0.05, 20), metal(0xf2fbff, 0.1, 0.3), [side * 1.5, -0.88, 1.95]); // fog lamps
  box(g, [0.55, 0.14, 0.03], metal(0xe6edf2, 0.5, 0.1), [0, -0.78, 1.97]); // plate
  box(g, [1.9, 0.2, 0.1], trim, [0, -0.78, 1.9]);
  for (const y of [-0.84, -0.78, -0.72]) box(g, [1.8, 0.02, 0.06], chrome, [0, y, 1.93]);
  box(g, [3.2, 0.05, 0.4], trim, [0, -1.0, 1.9]);
  box(g, [3.0, 0.02, 0.05], accent, [0, -0.985, 2.09]);

  return g;
}

/** The rest of the car: body tub, greenhouse, roof, boot, rear lamps, exhaust and fine detail. */
export function buildCabin() {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x6e0a12, roughness: 0.34, metalness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.12 });
  const trim = metal(0x0b0d10, 0.55, 0.4);
  const glass = metal(0x0a1620, 0.05, 0.9);
  const chrome = metal(0xb7bec4, 0.25);
  const accent = metal(0xe8edf1, 0.3, 0.6);
  const red = metal(0xff2a2a, 0.15, 0.2);

  box(g, [3.5, 1.5, 5.0], paint, [0, -0.3, -4.3]); // body tub, z -1.8 to -6.8
  box(g, [3.4, 0.12, 5.0], trim, [0, -1.05, -4.3]); // underbody

  // Greenhouse: side glass, pillars, roof and rear screen.
  for (const side of [-1, 1]) {
    box(g, [0.06, 0.8, 2.3], glass, [side * 1.62, 0.88, -3.95]);
    box(g, [0.12, 0.85, 0.14], paint, [side * 1.62, 0.88, -3.85]); // B pillar
    box(g, [0.12, 0.85, 0.16], paint, [side * 1.62, 0.88, -5.0]).rotation.x = 0.35; // C pillar
    box(g, [0.04, 0.03, 2.3], chrome, [side * 1.65, 0.46, -3.95]); // window trim
    box(g, [0.14, 0.1, 3.1], paint, [side * 1.62, 1.34, -3.9]); // roof rail
    for (const z of [-2.7, -4.35]) box(g, [0.02, 0.95, 0.025], trim, [side * 1.755, -0.05, z]); // door shut lines
    for (const z of [-2.35, -4.0]) box(g, [0.03, 0.05, 0.28], chrome, [side * 1.77, 0.18, z]); // door handles
    box(g, [0.06, 0.12, 3.4], trim, [side * 1.76, -0.93, -3.5]); // side skirt
    box(g, [0.02, 0.025, 0.2], metal(0xffb02e, 0.2, 0.2), [side * 1.77, 0.1, -1.0]); // side repeater
  }
  box(g, [3.35, 0.1, 2.0], paint, [0, 1.36, -3.9]); // roof
  box(g, [0.5, 0.025, 0.05], accent, [0, 1.42, -3.9]);
  box(g, [0.1, 0.18, 0.34], trim, [0, 1.46, -4.5]); // shark-fin aerial
  const rear = box(g, [3.2, 1.3, 0.05], glass, [0, 0.93, -5.4]);
  rear.rotation.x = 0.8;

  // Wipers on the windscreen.
  for (const x of [-0.5, 0.7]) box(g, [0.9, 0.025, 0.04], trim, [x, 0.56, -1.95]);

  // Boot and rear end.
  box(g, [3.0, 0.04, 1.2], metal(0x1b2127, 0.35, 0.6), [0, 0.47, -6.2]);
  box(g, [3.5, 0.42, 0.14], paint, [0, -0.2, -6.85]);
  for (const side of [-1, 1]) {
    box(g, [1.0, 0.14, 0.06], red, [side * 1.05, 0.12, -6.9]); // tail lamps
    box(g, [0.5, 0.04, 0.06], metal(0xffd0d0, 0.2, 0.2), [side * 1.05, 0.12, -6.92]);
    mesh(g, cylZ(0.085, 0.24, 20), chrome, [side * 0.75, -0.88, -6.95]); // exhaust tips
    mesh(g, cylZ(0.055, 0.26, 20), trim, [side * 0.75, -0.88, -6.95]);
  }
  box(g, [3.2, 0.14, 0.12], trim, [0, -0.9, -6.9]);
  box(g, [1.2, 0.04, 0.16], accent, [0, -0.98, -6.95]); // diffuser line
  box(g, [0.7, 0.16, 0.04], metal(0xe6edf2, 0.5, 0.1), [0, -0.3, -6.93]); // plate
  return g;
}

export function buildWheels() {
  const g = new THREE.Group();
  const rubber = metal(0x0c0d0f, 0.85, 0.1);
  const alloy = metal(0xcfd6dc, 0.22);
  const steel = metal(0x9aa2a9, 0.36);
  const paint = metal(0x14181d, 0.4, 0.6);
  const spoke = new THREE.BoxGeometry(0.04, 0.4, 0.09).translate(0, 0.25, 0);
  for (const [x, z] of [[-1.95, 0.9], [1.95, 0.9], [-1.95, -4.6], [1.95, -4.6]]) {
    const side = Math.sign(x);
    const w = new THREE.Group();
    w.position.set(x, -0.7, z);
    mesh(w, cylX(0.62, 0.4, 48), rubber);
    mesh(w, new THREE.TorusGeometry(0.56, 0.06, 12, 48).rotateY(Math.PI / 2), rubber, [side * 0.2, 0, 0]);
    mesh(w, cylX(0.44, 0.06, 40), alloy, [side * 0.19, 0, 0]);
    for (let i = 0; i < 5; i++) {
      for (const split of [-0.14, 0.14]) {
        const sp = mesh(w, spoke, alloy, [side * 0.2, 0, 0]);
        sp.rotation.x = (i / 5) * TAU + split;
      }
    }
    mesh(w, cylX(0.11, 0.08, 24), metal(0x15181c, 0.3), [side * 0.22, 0, 0]);
    mesh(w, new THREE.TorusGeometry(0.12, 0.015, 8, 28).rotateY(Math.PI / 2), metal(0xe8edf1, 0.3, 0.6), [side * 0.26, 0, 0]);
    mesh(w, cylX(0.34, 0.04, 40), steel, [side * 0.07, 0, 0]); // brake disc
    box(w, [0.12, 0.3, 0.2], metal(0xe8edf1, 0.3, 0.5), [side * 0.08, 0.28, 0.12]); // caliper
    g.add(w);
    // Arch lip over the top of the wheel.
    mesh(g, new THREE.TorusGeometry(0.7, 0.05, 8, 36, Math.PI).rotateY(Math.PI / 2), paint, [side * 1.84, -0.7, z]);
  }
  return g;
}

export function buildEngine() {
  const g = new THREE.Group();
  const iron = metal(0x4a5158, 0.5, 0.8);
  const cover = metal(0x2f353b, 0.35, 0.7);
  const chrome = metal(0xe3e8ec, 0.2);
  box(g, [1.5, 0.9, 1.2], iron, [0, -0.1, 0]); // block
  box(g, [1.3, 0.2, 1.0], metal(0x23272b, 0.5, 0.6), [0, -0.65, 0]); // oil pan
  box(g, [1.4, 0.22, 1.08], cover, [0, 0.46, 0]); // head cover
  box(g, [1.0, 0.03, 0.18], metal(GREEN, 0.3, 0.5), [0, 0.58, -0.3]);
  for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) box(g, [0.03, 0.025, 1.0], metal(0x1a1e22, 0.4, 0.6), [x, 0.58, 0]); // ribbed cover
  for (const z of [-0.35, 0.35]) box(g, [1.3, 0.025, 0.03], metal(0x1a1e22, 0.4, 0.6), [0, 0.58, z]);
  mesh(g, new THREE.TorusGeometry(0.12, 0.015, 8, 32).rotateX(Math.PI / 2), chrome, [0, 0.6, 0.05]); // badge ring
  const harness = new THREE.CatmullRomCurve3([[-0.65, 0.6, -0.4], [-0.2, 0.62, -0.46], [0.3, 0.62, -0.4], [0.66, 0.6, -0.5]].map((v) => new THREE.Vector3(...v)));
  mesh(g, new THREE.TubeGeometry(harness, 40, 0.022, 8), metal(0xf2c230, 0.45, 0.2)); // yellow wiring harness
  for (const x of [-0.55, -0.2, 0.2, 0.55]) {
    mesh(g, cylY(0.075, 0.26, 20), metal(0x15181c, 0.4), [x, 0.68, 0.2]); // ignition coils
    mesh(g, cylY(0.045, 0.06, 16), chrome, [x, 0.84, 0.2]);
  }
  box(g, [1.2, 0.22, 0.26], metal(0x20252a, 0.5, 0.5), [0, 0.42, 0.72]); // intake plenum
  mesh(g, cylX(0.3, 0.12), metal(0x15181c, 0.4), [0.84, 0, 0.15]); // crank pulley
  mesh(g, cylX(0.16, 0.12), metal(0x15181c, 0.4), [0.84, 0.38, 0.15]);
  mesh(g, cylX(0.07, 0.16, 16), chrome, [0.9, 0, 0.15]);
  // Bolted on: alternator (front) and spin-on oil filter (rear, low).
  const alt = metal(0x8d959c, 0.4, 0.8);
  mesh(g, cylX(0.24, 0.36), alt, [0.2, -0.3, 0.8]);
  mesh(g, cylX(0.265, 0.05), metal(0x4a5158, 0.5), [0.02, -0.3, 0.8]);
  mesh(g, cylX(0.265, 0.05), metal(0x4a5158, 0.5), [0.38, -0.3, 0.8]);
  mesh(g, new THREE.TorusGeometry(0.25, 0.018, 10, 40).rotateY(Math.PI / 2), metal(GREEN, 0.3, 0.4), [0.2, -0.3, 0.8]);
  mesh(g, cylX(0.12, 0.08, 24), metal(0x15181c, 0.4), [0.46, -0.3, 0.8]);
  mesh(g, cylY(0.15, 0.38, 28), metal(0xe8731a, 0.35, 0.6), [-0.35, -0.5, -0.78]);
  mesh(g, cylY(0.17, 0.05, 28), metal(0x23272b, 0.5), [-0.35, -0.7, -0.78]);
  g.scale.setScalar(0.8); // so it fits under the bonnet
  return g;
}

export function buildTurbo() {
  const g = new THREE.Group();
  const steel = metal(0xaab2b9, 0.3, 0.9);
  const hot = metal(0xb4562a, 0.55, 0.7);
  const dark = metal(0x15181c, 0.5, 0.5);
  mesh(g, cylX(0.12, 0.36, 24), metal(0x4a5158, 0.4, 0.8)); // centre section
  mesh(g, new THREE.TorusGeometry(0.26, 0.12, 18, 48, TAU * 0.82).rotateY(Math.PI / 2), steel, [0.3, 0, 0]); // compressor scroll
  mesh(g, cylX(0.15, 0.22, 24), steel, [0.52, 0, 0]);
  mesh(g, new THREE.TorusGeometry(0.15, 0.015, 8, 28).rotateY(Math.PI / 2), metal(GREEN, 0.3, 0.4), [0.63, 0, 0]);
  mesh(g, cylZ(0.09, 0.5, 20), dark, [0.3, 0.28, 0.25]); // charge pipe
  mesh(g, new THREE.TorusGeometry(0.28, 0.13, 18, 48, TAU * 0.82).rotateY(Math.PI / 2), hot, [-0.3, 0, 0]); // turbine scroll
  mesh(g, cylX(0.13, 0.3, 24), hot, [-0.52, 0, 0]);
  mesh(g, cylY(0.05, 0.28, 12), steel, [-0.3, 0.34, -0.12]); // wastegate actuator
  box(g, [0.04, 0.04, 0.18], steel, [-0.3, 0.46, -0.04]);
  g.rotation.y = Math.PI / 2;
  g.scale.setScalar(0.75);
  return g;
}

export function buildIntercooler() {
  const g = new THREE.Group();
  const alloy = metal(0xaeb6bd, 0.4, 0.8);
  const tank = metal(0x15181c, 0.55, 0.4);
  box(g, [1.8, 0.3, 0.2], alloy);
  for (let i = 0; i < 28; i++) box(g, [0.012, 0.3, 0.22], metal(0x30363c, 0.5, 0.5), [-0.85 + i * 0.065, 0, 0]);
  for (const x of [-1.0, 1.0]) box(g, [0.2, 0.36, 0.28], tank, [x, 0, 0]);
  for (const side of [-1, 1]) {
    const pipe = new THREE.CatmullRomCurve3([[side * 1.0, 0.1, 0], [side * 1.08, 0.3, -0.15], [side * 0.95, 0.5, -0.5], [side * 0.8, 0.55, -0.8]].map((v) => new THREE.Vector3(...v)));
    mesh(g, new THREE.TubeGeometry(pipe, 32, 0.075, 12), tank);
    mesh(g, new THREE.TorusGeometry(0.085, 0.018, 8, 24), metal(0xb7bec4, 0.3), [side * 1.0, 0.1, 0]);
  }
  return g;
}

export function buildCoolantTank() {
  const g = new THREE.Group();
  box(g, [0.36, 0.4, 0.26], metal(0xdfe6ea, 0.35, 0.1));
  box(g, [0.22, 0.26, 0.01], metal(0x3fa7ff, 0.25, 0.2), [0, -0.02, 0.135]); // coolant level window
  box(g, [0.26, 0.015, 0.012], metal(0x15181c, 0.5, 0.3), [0, 0.1, 0.136]);
  box(g, [0.26, 0.015, 0.012], metal(0x15181c, 0.5, 0.3), [0, -0.14, 0.136]);
  mesh(g, cylY(0.05, 0.06, 20), metal(0xdfe6ea, 0.35, 0.1), [0, 0.23, 0]);
  mesh(g, cylY(0.085, 0.1, 24), metal(0xf5c518, 0.35, 0.3), [0, 0.3, 0]); // yellow cap
  mesh(g, cylX(0.04, 0.3, 12), metal(0x15181c, 0.6, 0.3), [0.3, -0.1, 0]);
  return g;
}

export function buildAirFilter() {
  const g = new THREE.Group();
  const black = metal(0x16191c, 0.7, 0.3);
  box(g, [0.95, 0.38, 0.7], black);
  box(g, [0.99, 0.07, 0.74], metal(0x23272b, 0.6, 0.3), [0, 0.22, 0]);
  for (let i = -2; i <= 2; i++) box(g, [0.04, 0.05, 0.6], black, [i * 0.17, 0.28, 0]);
  mesh(g, cylZ(0.17, 0.8, 24), black, [0.25, 0, 0.75]); // intake duct
  mesh(g, new THREE.TorusGeometry(0.18, 0.02, 10, 32), metal(0xb7bec4, 0.3), [0.25, 0, 0.5]);
  box(g, [0.6, 0.05, 0.5], metal(0xeadfbf, 0.8, 0.0), [-0.12, 0.42, 0]); // pleated filter element
  for (let i = -3; i <= 3; i++) box(g, [0.03, 0.05, 0.5], metal(0xc9bc92, 0.8, 0.0), [-0.12 + i * 0.075, 0.46, 0]);
  return g;
}

export function buildRadiator() {
  const g = new THREE.Group();
  const alloy = metal(0xaeb6bd, 0.4, 0.8);
  const tank = metal(0x15181c, 0.6, 0.3);
  box(g, [2.4, 0.95, 0.14], alloy);
  for (let i = 0; i < 12; i++) box(g, [2.4, 0.016, 0.16], metal(0x3a4046, 0.5, 0.5), [0, -0.42 + i * 0.077, 0]);
  for (const x of [-1.3, 1.3]) box(g, [0.2, 1.0, 0.22], tank, [x, 0, 0]);
  mesh(g, cylY(0.08, 0.1, 20), metal(0xd8342c, 0.4, 0.5), [1.3, 0.5, 0]); // filler cap
  mesh(g, cylX(0.07, 0.2, 16), tank, [-1.5, 0.35, 0]); // hoses
  mesh(g, cylX(0.07, 0.2, 16), tank, [1.5, -0.35, 0]);
  mesh(g, new THREE.TorusGeometry(0.42, 0.03, 10, 48), tank, [0, 0, -0.24]); // fan shroud
  for (let i = 0; i < 7; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.015).translate(0.2, 0, 0), tank);
    blade.position.set(0, 0, -0.24);
    blade.rotation.z = (i / 7) * TAU;
    g.add(blade);
  }
  g.scale.setScalar(0.8);
  return g;
}


export function buildLamps() {
  const g = new THREE.Group();
  const chrome = metal(0xb7bec4, 0.25);
  const blade = new THREE.Shape();
  blade.moveTo(-0.58, -0.06);
  blade.lineTo(0.6, 0.17);
  blade.lineTo(0.56, 0.03);
  blade.lineTo(-0.5, -0.17);
  blade.closePath();
  const bladeGeometry = extrude(blade, 0.08, 0.01);
  for (const side of [-1, 1]) {
    const glow = side < 0 ? 0xffb02e : 0xaee6ff;
    const x = side * 1.12;
    const lens = mesh(g, bladeGeometry, metal(glow, 0.05, 0.2), [x, -0.14, 1.84]);
    lens.scale.x = side;
    box(g, [0.95, 0.025, 0.04], metal(glow, 0.2, 0.2), [x, -0.01, 1.9]).rotation.z = side * 0.16;
    mesh(g, cylZ(0.07, 0.05, 24), metal(0x0b0d10, 0.2, 0.6), [x - side * 0.2, -0.14, 1.9]);
    mesh(g, new THREE.TorusGeometry(0.075, 0.012, 8, 28), chrome, [x - side * 0.2, -0.14, 1.93]);
  }

  for (const side of [-1, 1]) box(g, [1.2, 0.34, 0.1], metal(0x0b0d10, 0.5, 0.4), [side * 1.12, -0.12, 1.8]); // housings
  return g;
}

export function buildTransmission() {
  const g = new THREE.Group();
  const alu = metal(0x8a9299, 0.4, 0.85);
  const dark = metal(0x23272b, 0.55, 0.6);
  mesh(g, cylX(0.3, 0.3, 40), alu, [0.2, 0, 0]); // bell housing
  box(g, [0.5, 0.5, 0.58], alu, [-0.1, -0.02, 0]); // gear case
  for (let i = 0; i < 4; i++) box(g, [0.03, 0.46, 0.5], dark, [-0.32 + i * 0.08 - 0.0, -0.02, 0]); // cooling ribs
  mesh(g, cylX(0.07, 0.4, 16), metal(0xcfd6dc, 0.25), [-0.42, -0.1, 0.05]); // drive shaft stub
  mesh(g, cylX(0.1, 0.06, 16), dark, [-0.34, -0.1, 0.05]);
  const bolts = 8;
  for (let i = 0; i < bolts; i++) {
    const a = (i / bolts) * TAU;
    mesh(g, cylX(0.022, 0.05, 8), metal(0x15181c, 0.4, 0.8), [0.36, Math.sin(a) * 0.27, Math.cos(a) * 0.27]);
  }
  box(g, [0.1, 0.12, 0.12], dark, [-0.12, 0.3, -0.1]); // selector
  mesh(g, cylY(0.015, 0.3, 8), metal(0xb7bec4, 0.3), [-0.12, 0.42, -0.1]);
  return g;
}

export function buildStrut() {
  const g = new THREE.Group();
  const dark = metal(0x20252b, 0.35);
  mesh(g, cylY(0.09, 0.9, 24), dark, [0, -0.15, 0]); // damper body
  mesh(g, cylY(0.04, 0.5, 16), metal(0xf0f4f7, 0.12), [0, 0.45, 0]); // rod
  mesh(g, cylY(0.16, 0.1, 24), dark, [0, -0.58, 0]);
  mesh(g, cylY(0.22, 0.06, 28), metal(0xb7bec4, 0.25), [0, 0.57, 0]); // top mount
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU;
    mesh(g, cylY(0.025, 0.05, 8), metal(0x3a4046, 0.4, 0.8), [Math.cos(a) * 0.14, 0.62, Math.sin(a) * 0.14]);
  }
  const pts = [];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    pts.push(new THREE.Vector3(Math.cos(t * TAU * 6) * 0.2, -0.5 + t * 1.0, Math.sin(t * TAU * 6) * 0.2));
  }
  mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.035, 10), metal(0xffb21f, 0.3, 0.55)); // coil spring
  mesh(g, new THREE.TorusGeometry(0.18, 0.04, 10, 28).rotateX(Math.PI / 2), dark, [0, -0.62, 0]);
  return g;
}

export function buildBrakeBooster() {
  const g = new THREE.Group();
  const alu = metal(0xaeb6bd, 0.35, 0.85);
  const black = metal(0x15181c, 0.5, 0.4);
  mesh(g, cylZ(0.34, 0.12, 40), metal(0x1b1f24, 0.45, 0.6), [0, 0, -0.06]); // booster shells
  mesh(g, cylZ(0.3, 0.14, 40), black, [0, 0, 0.07]);
  mesh(g, new THREE.TorusGeometry(0.33, 0.02, 8, 40), alu, [0, 0, 0.0]);
  mesh(g, cylZ(0.08, 0.36, 20), alu, [0.02, 0.06, 0.32]); // master cylinder
  mesh(g, cylZ(0.065, 0.1, 20), alu, [0.02, 0.06, 0.52]);
  box(g, [0.24, 0.14, 0.18], metal(0x3a2f1a, 0.4, 0.2), [0.02, 0.2, 0.3]); // fluid reservoir
  mesh(g, cylY(0.05, 0.05, 16), black, [0.02, 0.3, 0.3]);
  for (const x of [-0.08, 0.12]) {
    const line = new THREE.CatmullRomCurve3([[x, 0.0, 0.5], [x, -0.12, 0.62], [x - 0.1, -0.2, 0.8]].map((v) => new THREE.Vector3(...v)));
    mesh(g, new THREE.TubeGeometry(line, 16, 0.016, 8), metal(0xb87333, 0.35, 0.8)); // brake lines
  }
  for (const a of [0.8, 2.4, 3.9, 5.5]) mesh(g, cylZ(0.03, 0.2, 8), alu, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, -0.16]); // studs
  return g;
}

export function buildEcu() {
  const g = new THREE.Group();
  const alu = metal(0x20252a, 0.45, 0.7);
  box(g, [0.5, 0.12, 0.36], alu, [0.25, 0, 0]); // ECU
  for (let i = 0; i < 6; i++) box(g, [0.02, 0.03, 0.34], metal(0x30363c, 0.4, 0.7), [0.07 + i * 0.07, 0.075, 0]);
  box(g, [0.14, 0.09, 0.08], metal(0xd6dbe0, 0.5, 0.2), [0.12, 0.0, 0.2]); // connectors
  box(g, [0.14, 0.09, 0.08], metal(0x2f9bff, 0.5, 0.2), [0.34, 0.0, 0.2]);
  box(g, [0.2, 0.02, 0.1], metal(GREEN, 0.3, 0.4), [0.3, 0.075, -0.08]);
  box(g, [0.42, 0.12, 0.3], metal(0x2a2f35, 0.6, 0.3), [-0.3, 0, 0]); // fuse box
  box(g, [0.44, 0.02, 0.32], metal(0x15181c, 0.6, 0.3), [-0.3, 0.07, 0]);
  const fuses = [0xe74c3c, 0xf1c40f, 0x2ecc71, 0x3498db, 0xe67e22, 0xf1c40f];
  fuses.forEach((c, i) => {
    for (const z of [-0.07, 0.07]) box(g, [0.05, 0.03, 0.04], metal(c, 0.4, 0.2), [-0.45 + i * 0.07, 0.09, z]);
  });
  const wire = new THREE.CatmullRomCurve3([[0.5, 0, 0.1], [0.65, -0.05, 0.3], [0.5, -0.1, 0.5]].map((v) => new THREE.Vector3(...v)));
  mesh(g, new THREE.TubeGeometry(wire, 20, 0.03, 8), metal(0x15181c, 0.6, 0.2));
  return g;
}

export function buildAcCompressor() {
  const g = new THREE.Group();
  const alu = metal(0xc3cad0, 0.35, 0.85);
  mesh(g, cylX(0.2, 0.36, 36), alu);
  for (const x of [-0.12, -0.04, 0.04]) mesh(g, new THREE.TorusGeometry(0.205, 0.012, 8, 36).rotateY(Math.PI / 2), metal(0x6e767d, 0.4, 0.8), [x, 0, 0]);
  mesh(g, cylX(0.22, 0.08, 36), metal(0x15181c, 0.4, 0.5), [0.22, 0, 0]); // clutch pulley
  mesh(g, cylX(0.08, 0.1, 20), metal(GREEN, 0.3, 0.4), [0.28, 0, 0]);
  box(g, [0.2, 0.18, 0.22], alu, [-0.22, 0.1, 0]); // port block
  for (const [z, col] of [[-0.06, 0x2f9bff], [0.06, 0xd8342c]]) {
    const pipe = new THREE.CatmullRomCurve3([[-0.3, 0.14, z], [-0.45, 0.3, z], [-0.4, 0.45, z + 0.2]].map((v) => new THREE.Vector3(...v)));
    mesh(g, new THREE.TubeGeometry(pipe, 20, 0.035, 10), metal(0x15181c, 0.5, 0.4));
    mesh(g, new THREE.TorusGeometry(0.04, 0.012, 8, 20), metal(col, 0.4, 0.4), [-0.3, 0.14, z]).rotation.y = Math.PI / 2;
  }
  return g;
}

export function buildExhaust() {
  const g = new THREE.Group();
  const hot = metal(0x6b4a3a, 0.6, 0.7);
  const steel = metal(0xaab2b9, 0.3, 0.9);
  const pts = (arr) => new THREE.CatmullRomCurve3(arr.map((v) => new THREE.Vector3(...v)));
  for (const x of [-0.42, -0.14, 0.14, 0.42]) {
    mesh(g, new THREE.TubeGeometry(pts([[x, 0.28, 0.35], [x, 0.2, 0.1], [x * 0.3, 0.0, -0.1]]), 24, 0.06, 10), hot); // runners
    mesh(g, cylY(0.065, 0.04, 16), steel, [x, 0.3, 0.37]);
  }
  mesh(g, new THREE.TubeGeometry(pts([[0, 0.0, -0.1], [0, -0.2, -0.25], [0, -0.35, -0.5]]), 20, 0.1, 12), hot); // collector
  mesh(g, cylZ(0.12, 0.4, 24), steel, [0, -0.4, -0.7]); // catalytic converter
  mesh(g, new THREE.TorusGeometry(0.125, 0.015, 8, 24), metal(0x3a4046, 0.4, 0.8), [0, -0.4, -0.52]);
  mesh(g, cylZ(0.05, 0.3, 16), steel, [0, -0.4, -1.0]);
  mesh(g, cylY(0.025, 0.12, 8), metal(0x15181c, 0.4), [0.1, -0.28, -0.6]); // oxygen sensor
  // Fuel rail with injectors, sitting along the head.
  mesh(g, cylX(0.03, 1.1, 12), metal(0xd6dbe0, 0.25), [0, 0.33, 0.46]);
  for (const x of [-0.42, -0.14, 0.14, 0.42]) mesh(g, cylY(0.025, 0.1, 10), metal(0x15181c, 0.4), [x, 0.28, 0.46]);
  return g;
}

export function buildBottles() {
  const g = new THREE.Group();
  const jug = metal(0xf5f1e6, 0.45, 0.1);
  box(g, [0.34, 0.4, 0.22], jug); // 5 L oil jug
  mesh(g, cylY(0.06, 0.06, 20), jug, [0.06, 0.23, 0]);
  mesh(g, cylY(0.07, 0.07, 20), metal(0xf5c518, 0.35, 0.3), [0.06, 0.29, 0]);
  box(g, [0.3, 0.22, 0.01], metal(0xf5c518, 0.4, 0.2), [0, -0.02, 0.116]); // label
  box(g, [0.3, 0.04, 0.012], metal(GREEN, 0.3, 0.4), [0, -0.12, 0.118]);
  mesh(g, new THREE.TorusGeometry(0.06, 0.015, 8, 20, Math.PI), jug, [-0.1, 0.22, 0]); // handle
  const bottle = new THREE.Group();
  bottle.position.set(0, -0.06, 0.38);
  mesh(bottle, cylY(0.1, 0.34, 28), metal(0xeaf6ff, 0.35, 0.1));
  mesh(bottle, cylY(0.05, 0.06, 20), metal(0xeaf6ff, 0.35, 0.1), [0, 0.2, 0]);
  mesh(bottle, cylY(0.06, 0.05, 20), metal(0x2f9bff, 0.35, 0.3), [0, 0.25, 0]);
  mesh(bottle, cylY(0.102, 0.16, 28), metal(0x2f9bff, 0.4, 0.2), [0, -0.02, 0]); // fuel-treatment label
  g.add(bottle);
  return g;
}

export function buildTreatments() {
  const g = new THREE.Group();
  mesh(g, cylY(0.1, 0.42, 28), metal(0xd8342c, 0.35, 0.5)); // aerosol cleaner
  mesh(g, cylY(0.1, 0.03, 28), metal(0xb7bec4, 0.25), [0, 0.225, 0]);
  mesh(g, cylY(0.05, 0.08, 20), metal(0x15181c, 0.4), [0, 0.28, 0]);
  mesh(g, cylY(0.103, 0.12, 28), metal(0xf5f1e6, 0.5, 0.1), [0, 0.0, 0]);
  const can = new THREE.Group();
  can.position.set(0.28, -0.07, 0.05);
  mesh(can, cylY(0.14, 0.28, 32), metal(0xb7bec4, 0.3, 0.8)); // flush tin
  mesh(can, cylY(0.145, 0.1, 32), metal(GREEN, 0.35, 0.4), [0, 0.0, 0]);
  mesh(can, cylY(0.12, 0.02, 32), metal(0x6e767d, 0.3, 0.8), [0, 0.15, 0]);
  g.add(can);
  const small = new THREE.Group();
  small.position.set(-0.26, -0.1, 0.05);
  mesh(small, cylY(0.07, 0.24, 24), metal(0xffb21f, 0.4, 0.3));
  mesh(small, cylY(0.04, 0.05, 16), metal(0x15181c, 0.4), [0, 0.145, 0]);
  g.add(small);
  return g;
}

export function buildInterior() {
  const g = new THREE.Group();
  const leather = metal(0x23282e, 0.65, 0.2);
  const stitch = metal(GREEN, 0.4, 0.3);
  const dark = metal(0x0b0d10, 0.55, 0.4);
  box(g, [3.0, 0.3, 0.55], dark, [0, 0.62, -2.35]); // dashboard
  box(g, [0.8, 0.34, 0.05], metal(0x2fd6a5, 0.2, 0.2), [0, 0.92, -2.4]); // screen
  mesh(g, new THREE.TorusGeometry(0.27, 0.035, 12, 40), dark, [-0.55, 0.88, -2.8]).rotation.x = -0.9; // steering wheel
  mesh(g, cylY(0.04, 0.3, 12), dark, [-0.55, 0.78, -2.65]).rotation.x = -0.9;
  box(g, [0.34, 1.0, 1.2], dark, [0, 0.55, -3.6]).scale.set(0.55, 0.3, 1); // console
  for (const x of [-0.55, 0.55]) {
    box(g, [0.62, 0.16, 0.7], leather, [x, 0.55, -3.55]); // front seats
    box(g, [0.62, 0.78, 0.14], leather, [x, 0.95, -3.95]).rotation.x = -0.18;
    box(g, [0.3, 0.2, 0.12], leather, [x, 1.4, -4.05]);
    box(g, [0.5, 0.02, 0.02], stitch, [x, 0.95, -3.87]);
  }
  box(g, [1.9, 0.16, 0.7], leather, [0, 0.55, -4.7]); // rear bench
  box(g, [1.9, 0.7, 0.14], leather, [0, 0.9, -5.1]).rotation.x = -0.12;
  return g;
}

export function buildRoofBox() {
  const g = new THREE.Group();
  const shell = metal(0x1a1f25, 0.35, 0.6);
  const prof = new THREE.Shape();
  prof.moveTo(-0.95, 0);
  prof.lineTo(0.95, 0);
  prof.lineTo(0.8, 0.28);
  prof.quadraticCurveTo(0.3, 0.42, -0.5, 0.34);
  prof.quadraticCurveTo(-0.9, 0.3, -0.95, 0);
  const geometry = extrude(prof, 0.95, 0.03).rotateY(Math.PI / 2); // length along the car
  mesh(g, geometry, shell, [0, 0.12, 0]);
  box(g, [0.06, 0.03, 1.5], metal(GREEN, 0.3, 0.4), [0, 0.44, 0]);
  for (const x of [-0.7, 0.7]) box(g, [0.05, 0.08, 2.4], metal(0xb7bec4, 0.3, 0.8), [x, 0.02, 0]); // roof rails
  for (const z of [-0.6, 0.6]) box(g, [1.6, 0.05, 0.07], metal(0xb7bec4, 0.3, 0.8), [0, 0.07, z]); // cross bars
  return g;
}

// home: assembled position. away: extra offset when fully pulled apart.
// hinge: X rotation (radians) when fully open. static: scenery that is not a shop part. reach: camera framing override.
export const MODELS = [
  { key: "body", build: buildBody, home: [0, 0, 0], away: [0, 0, 0], static: true },
  { key: "cabin", build: buildCabin, home: [0, 0, 0], away: [0, 0, 0], static: true },
  { key: "wheels", build: buildWheels, home: [0, 0, 0], away: [0, 0, 0], static: true },
  { key: "bonnet", build: buildBonnet, home: [0, 0.45, -1.6], away: [0, 0, 0], hinge: -1.3, static: true },
  { key: "intercooler", build: buildIntercooler, home: [0, -0.8, 1.48], away: [0, 0, 0], static: true },
  { key: "coolant", build: buildCoolantTank, home: [-1.25, -0.78, -1.05], away: [0, 0, 0], static: true },
  // Shop parts, one per category. Each key is also a stage in data.js.
  { key: "engine", build: buildEngine, home: [0, -0.39, -0.05], away: [0, 0.95, 0] },
  { key: "transmission", build: buildTransmission, home: [-0.95, -0.6, 0.12], away: [-0.9, 0.7, 0.2] },
  { key: "strut", build: buildStrut, home: [1.4, -0.4, -0.5], away: [0.9, 0.9, -0.2] },
  { key: "brakes", build: buildBrakeBooster, home: [-0.55, -0.15, -1.5], away: [-0.7, 0.9, -0.8] },
  { key: "ecu", build: buildEcu, home: [0.15, -0.88, -1.1], away: [0, 0.8, -0.9] },
  { key: "radiator", build: buildRadiator, home: [0, -0.38, 1.28], away: [0, 1.0, 0.8] },
  { key: "ac", build: buildAcCompressor, home: [-0.6, -0.8, 0.72], away: [-0.9, 0.4, 0.6] },
  { key: "lamps", build: buildLamps, home: [0, 0, 0], away: [0, 0.4, 0.9], reach: 1.5 },
  { key: "airbox", build: buildAirFilter, home: [1.1, -0.8, -1.05], away: [0.8, 0.95, -0.5] },
  { key: "interior", build: buildInterior, home: [0, 0, 0], away: [0, 0.3, 0] },
  { key: "exhaust", build: buildExhaust, home: [0, -0.45, -0.75], away: [0, 0.5, -0.9] },
  { key: "turbo", build: buildTurbo, home: [1.1, -0.62, 0.2], away: [0.9, 0.8, 0.2] },
  { key: "oils", build: buildBottles, home: [-1.35, -0.78, 0.72], away: [-0.8, 0.9, 0.5] },
  { key: "treatments", build: buildTreatments, home: [1.4, -0.8, 0.95], away: [0.8, 0.9, 0.6] },
  { key: "roofbox", build: buildRoofBox, home: [0, 1.41, -3.9], away: [0, 0.8, 0] },
];
