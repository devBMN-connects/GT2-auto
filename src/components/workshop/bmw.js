// Loads the real car model and gives it the same interface as the procedural car in car.js.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { cutBonnet } from "./bonnet";

export const MODEL_URL = "/model/bmw_m4_widebody_modified.glb";
const LENGTH = 4.8; // metres, the zones in items.js are laid out for about this

/** A mesh's zone from the node it hangs under, or from where it sits (car frame). */
function zoneOfMesh(o, root, box) {
  for (let p = o; p && p !== root; p = p.parent) {
    if (/^(TIRE|CALIPER|ROTOR|WHEEL)_/i.test(p.name)) return "wheels";
  }
  const b = new THREE.Box3().setFromObject(o);
  const c = b.getCenter(new THREE.Vector3());
  const sz = b.getSize(new THREE.Vector3());
  if (sz.z > 2.5) return null; // whole-car pieces: decided by where you click
  if (c.z > 1.7) return "front";
  if (c.z < -1.7) return "rear";
  return null;
}

export function loadCar() {
  return new Promise((resolve, reject) => {
    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        const root = gltf.scene;
        const group = new THREE.Group();
        group.add(root);
        group.updateMatrixWorld(true);

        // 1. Make the long axis run along Z.
        let box = new THREE.Box3().setFromObject(root);
        let size = box.getSize(new THREE.Vector3());
        if (size.x > size.z) { root.rotation.y += Math.PI / 2; group.updateMatrixWorld(true); }

        // 2. Nose to +Z: the headlights sit in front of the middle of the car.
        box = new THREE.Box3().setFromObject(root);
        const mid = box.getCenter(new THREE.Vector3());
        const lamps = new THREE.Box3();
        root.traverse((o) => { if (o.isMesh && o.name.toLowerCase().includes("headlight")) lamps.expandByObject(o); });
        if (!lamps.isEmpty() && lamps.getCenter(new THREE.Vector3()).z < mid.z) { root.rotation.y += Math.PI; group.updateMatrixWorld(true); }

        // 3. Scale to length, centre, sit on the floor.
        box = new THREE.Box3().setFromObject(root);
        size = box.getSize(new THREE.Vector3());
        const s = LENGTH / size.z;
        root.scale.multiplyScalar(s);
        group.updateMatrixWorld(true);
        box = new THREE.Box3().setFromObject(root);
        const c = box.getCenter(new THREE.Vector3());
        root.position.set(root.position.x - c.x, root.position.y - box.min.y, root.position.z - c.z);
        group.updateMatrixWorld(true);

        // 4. Materials: tame the heavy transmission glass, record base opacity.
        const materials = new Set();
        root.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = true;
          o.receiveShadow = true;
          const list = Array.isArray(o.material) ? o.material : [o.material];
          list.forEach((m) => {
            if (m.transmission > 0) {
              m.transmission = 0;
              m.transparent = true;
              m.opacity = 0.3;
              m.depthWrite = false;
              m.userData.base = 0.3;
              if (m.name === "window") {
                m.color.set(0x010102);
                m.opacity = 0.88;
                m.roughness = 0.04;
                m.userData.base = 0.88;
              }
            }
            if (m.name === "glasswindshiled") {
              m.color.set(0x010102);
              m.transparent = true;
              m.opacity = 0.86;
              m.depthWrite = false;
              m.userData.base = 0.86;
            }
            // The body paint carries a fine carbon weave that shimmers at screen size.
            if (/PaintTNR/.test(m.name)) {
              m.normalMap = null;
              m.metalness = 0.65;
              m.roughness = 0.3;
              m.color.setRGB(0.5, 0.52, 0.55);
            }
            // Perfect mirrors turn every lamp into a hard glare spot.
            if (m.roughness < 0.12 && !m.transparent) m.roughness = 0.12;
            for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.anisotropy = 8;
            m.envMapIntensity = 1;
            materials.add(m);
          });
        });

        // 5. Zones by mesh name, then the bonnet is cut out and put on a hinge.
        const zones = new Map();
        root.traverse((o) => {
          if (!o.isMesh) return;
          const z = zoneOfMesh(o, root, null);
          if (z) zones.set(o, z);
        });
        const isLampOrGlass = (o) => {
          for (let p = o; p && p !== root; p = p.parent) if (/_HL_|headlight/i.test(p.name)) return true;
          return /glass|window|windshi|_HL_/i.test(o.material.name);
        };
        const { bonnet, bay, parts } = cutBonnet(group, root, isLampOrGlass);
        parts.forEach((o) => { zones.set(o, "bay"); materials.add(o.material); });
        zones.set(bay, "bay");
        bay.traverse((o) => { if (o.isMesh) materials.add(o.material); });

        // 6. Where is a hit on the body? (for the meshes with no name rule)
        const finalBox = new THREE.Box3().setFromObject(group);
        const zoneOf = (object, point) => {
          for (let o = object; o; o = o.parent) if (zones.has(o)) return zones.get(o);
          const p = group.worldToLocal(point.clone());
          // Most of the bonnet is part of the one-piece paint mesh, so match it by position.
          if (p.z > 0.95 && p.z < 2.15 && p.y > 0.72 && Math.abs(p.x) < 0.75) return "bay";
          if (p.y > finalBox.max.y - 0.2 && p.z < 0.6 && p.z > -1.3) return "roof";
          if (p.y > finalBox.max.y - 0.5 && p.z > -1.4 && p.z < 1.0) return "cabin";
          if (p.z > 1.7) return "front";
          if (p.z < -1.7) return "rear";
          return "body";
        };

        resolve({ group, bonnet, bay, materials: [...materials], zoneOf, box: finalBox });
      },
      undefined,
      reject,
    );
  });
}
