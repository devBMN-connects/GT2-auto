// This model's bonnet is welded into the body, so we cut it out ourselves: every triangle
// inside the bonnet outline is split exactly on its edges and moved onto a hinge.
import * as THREE from "three";
import { ZONE_BY_KEY } from "./items";

// Top view of the bonnet, [x, z] in the car frame (nose towards +z). Must stay convex.
const OUTLINE = [[-0.71, 1.04], [0.71, 1.04], [0.69, 1.62], [0.56, 2.04], [0.3, 2.17], [-0.3, 2.17], [-0.56, 2.04], [-0.69, 1.62]];
const MIN_Y = 0.67; // below this is grille, lamps and bumper

// Each plane returns >= 0 for points on the bonnet side.
const PLANES = [
  (p) => p.y - MIN_Y,
  ...OUTLINE.map(([x1, z1], i) => {
    const [x2, z2] = OUTLINE[(i + 1) % OUTLINE.length];
    return (p) => (x2 - x1) * (p.z - z1) - (z2 - z1) * (p.x - x1);
  }),
];

const mix = (a, b, t) => ({ p: a.p.clone().lerp(b.p, t), data: a.data.map((v, i) => v + (b.data[i] - v) * t) });

/** Split a convex polygon by one plane into [inside, outside]. */
function split(poly, plane) {
  const inside = [];
  const outside = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const da = plane(a.p);
    const db = plane(b.p);
    (da >= 0 ? inside : outside).push(a);
    if ((da >= 0) !== (db >= 0)) {
      const cut = mix(a, b, da / (da - db));
      inside.push(cut);
      outside.push(cut);
    }
  });
  return [inside, outside];
}

/** Returns { inside, outside } geometries, or null if the mesh does not reach the bonnet. */
function cutGeometry(mesh) {
  const source = mesh.geometry;
  const names = Object.keys(source.attributes);
  const attributes = names.map((n) => source.attributes[n]);
  const index = source.index;
  const count = index ? index.count : source.attributes.position.count;
  const vertex = (i) => ({
    p: new THREE.Vector3().fromBufferAttribute(source.attributes.position, i).applyMatrix4(mesh.matrixWorld),
    data: attributes.flatMap((a) => Array.from({ length: a.itemSize }, (_, k) => a.getComponent(i, k))),
  });
  const inside = [];
  const outside = [];
  const fan = (list, poly) => { for (let i = 1; i + 1 < poly.length; i++) list.push(poly[0], poly[i], poly[i + 1]); };

  for (let i = 0; i < count; i += 3) {
    let poly = [0, 1, 2].map((k) => vertex(index ? index.getX(i + k) : i + k));
    for (const plane of PLANES) {
      const [keep, drop] = split(poly, plane);
      fan(outside, drop);
      poly = keep;
      if (poly.length < 3) break;
    }
    fan(inside, poly);
  }
  if (!inside.length) return null;

  const build = (verts) => {
    const geometry = new THREE.BufferGeometry();
    let offset = 0;
    names.forEach((name, n) => {
      const size = attributes[n].itemSize;
      const array = new Float32Array(verts.length * size);
      verts.forEach((v, i) => { for (let k = 0; k < size; k++) array[i * size + k] = v.data[offset + k]; });
      geometry.setAttribute(name, new THREE.BufferAttribute(array, size));
      offset += size;
    });
    return geometry;
  };
  return { inside: build(inside), outside: build(outside), points: inside.map((v) => v.p) };
}

/** The tub and engine seen once the bonnet is up. */
function engineBay(surface) {
  const bay = new THREE.Group();
  const black = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.75, metalness: 0.4, side: THREE.DoubleSide });
  const floor = 0.4;
  // Walls follow the outline, each corner as tall as the bonnet above it.
  const corners = OUTLINE.map(([x, z]) => {
    let best = Infinity;
    let y = MIN_Y;
    for (const p of surface) {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < best) { best = d; y = p.y; }
    }
    return new THREE.Vector3(x * 0.99, y - 0.012, z);
  });
  const triangles = [];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % corners.length];
    const a0 = new THREE.Vector3(a.x, floor, a.z);
    const b0 = new THREE.Vector3(b.x, floor, b.z);
    triangles.push(a, a0, b, b, a0, b0);
  });
  for (let i = 1; i + 1 < corners.length; i++) {
    triangles.push(...[corners[0], corners[i], corners[i + 1]].map((c) => new THREE.Vector3(c.x, floor, c.z)));
  }
  const tub = new THREE.BufferGeometry().setFromPoints(triangles);
  tub.computeVertexNormals();
  bay.add(new THREE.Mesh(tub, black));

  const engine = ZONE_BY_KEY.bay.items.find((i) => i.key === "engine").build();
  const size = new THREE.Box3().setFromObject(engine).getSize(new THREE.Vector3());
  engine.scale.setScalar(Math.min(1.05 / size.x, 0.85 / size.z, 0.46 / size.y));
  const box = new THREE.Box3().setFromObject(engine);
  const centre = box.getCenter(new THREE.Vector3());
  engine.position.set(-centre.x, 0.78 - box.max.y, 1.55 - centre.z);
  bay.add(engine);

  const alloy = new THREE.MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.35, metalness: 0.9 });
  const bar = (from, to) => {
    const dir = to.clone().sub(from);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, dir.length(), 12), alloy);
    m.position.copy(from).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    bay.add(m);
  };
  // Strut braces
  for (const s of [-1, 1]) bar(new THREE.Vector3(0.58 * s, 0.73, 1.48), new THREE.Vector3(0.08 * s, 0.77, 1.1));
  bar(new THREE.Vector3(-0.58, 0.73, 1.48), new THREE.Vector3(0.58, 0.73, 1.48));
  return bay;
}

/**
 * Cuts the bonnet out of `root` and returns { bonnet, bay, parts }.
 * `skip(mesh)` keeps lamps and glass out of the cut.
 */
export function cutBonnet(group, root, skip) {
  group.updateMatrixWorld(true);
  const meshes = [];
  root.traverse((o) => { if (o.isMesh && !skip(o)) meshes.push(o); });

  const panels = [];
  const surface = [];
  for (const mesh of meshes) {
    const cut = cutGeometry(mesh);
    if (!cut) continue;
    const panel = new THREE.Mesh(cut.inside, mesh.material);
    panel.applyMatrix4(mesh.matrixWorld);
    panel.castShadow = true;
    mesh.geometry.dispose();
    mesh.geometry = cut.outside;
    panels.push(panel);
    surface.push(...cut.points);
  }

  const bonnet = new THREE.Group();
  const backY = surface.reduce((y, p) => (p.z < 1.1 && Math.abs(p.x) < 0.5 ? Math.max(y, p.y) : y), MIN_Y);
  bonnet.position.set(0, backY, OUTLINE[0][1]);
  group.add(bonnet);
  group.updateMatrixWorld(true);

  // A dark lining so the underside of the raised bonnet is not see-through.
  const lining = new THREE.MeshStandardMaterial({ color: 0x14171b, roughness: 0.8, metalness: 0.3, side: THREE.BackSide });
  const parts = [];
  for (const panel of panels) {
    const under = new THREE.Mesh(panel.geometry, lining);
    under.applyMatrix4(panel.matrix.compose(panel.position, panel.quaternion, panel.scale));
    for (const m of [panel, under]) { group.add(m); m.updateMatrixWorld(true); bonnet.attach(m); parts.push(m); }
  }

  const bay = engineBay(surface);
  bay.visible = false;
  group.add(bay);
  return { bonnet, bay, parts };
}
