// A dark photo studio around the car: seamless backdrop, floor, softboxes, the brand sign
// and the oils shelf. Units are metres, ground is y = 0.
import * as THREE from "three";
import { metal, box, buildBottles, buildTreatments } from "../scene/models";

const canvasTexture = (w, h, draw, repeat) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
};

function sign() {
  return canvasTexture(1024, 384, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.textAlign = "center";
    g.textBaseline = "middle";
    const line = (text, font, y) => {
      g.font = font;
      g.shadowColor = "#3ef08f";
      g.shadowBlur = 40;
      g.fillStyle = "#c9ffe0";
      g.fillText(text, w / 2, y);
      g.shadowBlur = 0;
      g.fillStyle = "#ffffff";
      g.fillText(text, w / 2, y);
    };
    line("GT2 AUTO", "italic 900 170px 'Arial Black', Impact, sans-serif", 125);
    line("SPARE PARTS HUB", "italic 900 92px 'Arial Black', Impact, sans-serif", 290);
  });
}

function shelf() {
  const g = new THREE.Group();
  const steel = metal(0x40464d, 0.5, 0.8);
  for (const x of [-0.95, 0.95]) for (const z of [-0.28, 0.28]) box(g, [0.05, 2.2, 0.05], steel, [x, 1.1, z]);
  for (const y of [0.35, 0.95, 1.55, 2.15]) box(g, [2.0, 0.04, 0.62], metal(0x59606a, 0.5, 0.7), [0, y, 0]);
  // Oil jugs and treatments, lined up.
  const jug = buildBottles();
  jug.scale.setScalar(0.85);
  for (let i = 0; i < 4; i++) {
    const j = buildBottles();
    j.scale.setScalar(0.85);
    j.position.set(-0.75 + i * 0.5, 1.2, 0);
    j.rotation.y = -0.1;
    g.add(j);
  }
  for (let i = 0; i < 3; i++) {
    const t = buildTreatments();
    t.scale.setScalar(1.0);
    t.position.set(-0.6 + i * 0.6, 1.8, 0);
    g.add(t);
  }
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 20), metal([0xf5c518, 0x2f9bff, 0xd8342c, 0xf5f1e6, 0x1fd673][i], 0.4, 0.3));
    b.position.set(-0.8 + i * 0.4, 0.5, 0.05);
    g.add(b);
  }
  return g;
}

export function buildRoom({ light }) {
  const g = new THREE.Group();

  // Seamless backdrop: one round wall that fades from the floor tone up into black.
  const fade = canvasTexture(4, 512, (c, w, h) => {
    const grd = c.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, "#050607");
    grd.addColorStop(0.5, "#0b0d10");
    grd.addColorStop(0.8, "#1b1f25");
    grd.addColorStop(1, "#0d0f12");
    c.fillStyle = grd;
    c.fillRect(0, 0, w, h);
  });
  const backdrop = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 16, 10, 64, 1, true),
    new THREE.MeshBasicMaterial({ map: fade, side: THREE.BackSide, fog: false }),
  );
  backdrop.position.y = 4.98;
  g.add(backdrop);

  // Polished floor. On desktop it is slightly see-through over a mirror.
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.42, metalness: 0.2, transparent: true, opacity: light ? 1 : 0.84 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 64).rotateX(-Math.PI / 2), floorMat);
  floor.receiveShadow = true;
  g.add(floor);

  // Brand sign.
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.1), new THREE.MeshBasicMaterial({ map: sign(), transparent: true, toneMapped: false, opacity: 0.92 }));
  signMesh.position.set(0, 3.15, -8.95);
  g.add(signMesh);

  // Softboxes: large soft panels that give the paint clean, long reflections. The scene bakes
  // them into its environment map, then hides them so they never show up in the picture.
  const softboxes = new THREE.Group();
  g.add(softboxes);
  const softbox = (w, d, x, y, z, strength) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf4f6fa).multiplyScalar(strength), side: THREE.DoubleSide }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0.7, 0);
    softboxes.add(panel);
  };
  softbox(2.2, 6, 0, 5.6, 0, 1.7);
  softbox(0.5, 6, -5.2, 3.6, 0, 1.3);
  softbox(0.5, 6, 5.2, 3.6, 0, 1.3);
  softbox(5, 0.6, 0, 4.2, 6.5, 0.8);

  const fluids = shelf();
  fluids.position.set(3.6, 0, -8.55);
  g.add(fluids);

  return { group: g, fluids, softboxes };
}
