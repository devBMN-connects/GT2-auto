// The workshop around the car: floor, walls, ceiling lights and props. Units are metres, ground is y = 0.
import * as THREE from "three";
import { metal, mesh, box, cylY, cylX, TAU, buildBottles, buildTreatments } from "../scene/models";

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

// A fixed pseudo-random, so the room looks the same on every visit.
const rand = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

function concrete() {
  return canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = "#4a4d50";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const v = 60 + rand() * 40;
      g.fillStyle = `rgba(${v},${v},${v + 2},${0.05 + rand() * 0.12})`;
      g.fillRect(rand() * w, rand() * h, 1 + rand() * 4, 1 + rand() * 4);
    }
    for (let i = 0; i < 14; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 30 + rand() * 90;
      const grd = g.createRadialGradient(x, y, 2, x, y, r);
      grd.addColorStop(0, "rgba(15,15,16,0.35)");
      grd.addColorStop(1, "rgba(15,15,16,0)");
      g.fillStyle = grd;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.strokeStyle = "rgba(20,20,22,0.7)";
    g.lineWidth = 3;
    g.strokeRect(0, 0, w, h);
  }, [4, 4]);
}

function blocks() {
  return canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = "#23272b";
    g.fillRect(0, 0, w, h);
    const bw = 128;
    const bh = 64;
    for (let y = 0; y < h / bh; y++) {
      for (let x = -1; x < w / bw; x++) {
        const v = 38 + rand() * 14;
        g.fillStyle = `rgb(${v},${v + 3},${v + 6})`;
        g.fillRect(x * bw + (y % 2) * (bw / 2) + 2, y * bh + 2, bw - 4, bh - 4);
      }
    }
  }, [5, 2]);
}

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

function toolChest() {
  const g = new THREE.Group();
  const red = metal(0xb3121e, 0.45, 0.5);
  box(g, [1.2, 1.1, 0.6], red, [0, 0.55, 0]);
  for (let i = 0; i < 5; i++) {
    box(g, [1.12, 0.17, 0.02], metal(0x8e0e18, 0.4, 0.5), [0, 0.14 + i * 0.2, 0.31]);
    box(g, [0.5, 0.025, 0.03], metal(0xc9d0d6, 0.2, 1), [0, 0.16 + i * 0.2, 0.34]);
  }
  box(g, [1.25, 0.05, 0.65], metal(0x1a1c1f, 0.6, 0.4), [0, 1.12, 0]);
  for (const x of [-0.5, 0.5]) mesh(g, cylX(0.05, 0.05, 16).rotateX(Math.PI / 2), metal(0x0a0a0a, 0.8, 0.1), [x, 0.05, 0.1]);
  box(g, [1.25, 0.5, 0.6], red, [0, 1.4, 0]).scale.set(1, 1, 0.9);
  return g;
}

function bench() {
  const g = new THREE.Group();
  const steel = metal(0x6d747b, 0.45, 0.8);
  box(g, [2.2, 0.06, 0.8], metal(0x8c6a45, 0.7, 0.1), [0, 0.92, 0]);
  for (const x of [-1.0, 1.0]) for (const z of [-0.33, 0.33]) box(g, [0.06, 0.9, 0.06], steel, [x, 0.45, z]);
  box(g, [2.0, 0.04, 0.7], steel, [0, 0.3, 0]);
  box(g, [0.18, 0.12, 0.2], metal(0x2b2e33, 0.5, 0.7), [0.7, 1.0, 0]); // vice
  box(g, [0.3, 0.18, 0.18], metal(0xf5c518, 0.5, 0.2), [-0.5, 1.03, 0.1]); // tool box
  return g;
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

function tyreStack(n) {
  const g = new THREE.Group();
  const rubber = metal(0x0c0c0d, 0.9, 0.05);
  for (let i = 0; i < n; i++) {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.12, 18, 40).rotateX(Math.PI / 2), rubber);
    t.position.y = 0.12 + i * 0.24;
    t.rotation.y = i * 0.7;
    g.add(t);
    mesh(g, cylY(0.2, 0.16, 28), metal(0x9aa2a9, 0.35, 0.9), [0, 0.12 + i * 0.24, 0]);
  }
  return g;
}

function barrel(color) {
  const g = new THREE.Group();
  mesh(g, cylY(0.3, 0.9, 32), metal(color, 0.5, 0.6), [0, 0.45, 0]);
  for (const y of [0.15, 0.45, 0.75]) mesh(g, new THREE.TorusGeometry(0.3, 0.012, 8, 36).rotateX(Math.PI / 2), metal(0x1a1c1f, 0.5, 0.6), [0, y, 0]);
  mesh(g, cylY(0.1, 0.02, 20), metal(0x9aa2a9, 0.3, 0.9), [0, 0.91, 0]);
  return g;
}

function pegboard() {
  const g = new THREE.Group();
  box(g, [2.4, 1.2, 0.04], metal(0x2c3036, 0.7, 0.3));
  const colours = [0xb3121e, 0xf5c518, 0x2f9bff, 0xc9d0d6];
  for (let i = 0; i < 12; i++) {
    const c = colours[i % colours.length];
    box(g, [0.05, 0.4 + (i % 3) * 0.1, 0.05], metal(c, 0.4, 0.6), [-1.05 + i * 0.19, 0.2, 0.05]);
    box(g, [0.16, 0.06, 0.05], metal(0xc9d0d6, 0.3, 1), [-1.05 + i * 0.19, -0.1 - (i % 2) * 0.2, 0.05]);
  }
  return g;
}

export function buildRoom({ light }) {
  const g = new THREE.Group();
  const lights = [];

  const W = 9;
  const FRONT = 7;
  const BACK = -9;
  const H = 5;

  // Floor, with a faint mirror under a concrete layer.
  const floorMat = new THREE.MeshStandardMaterial({ map: concrete(), roughness: 0.5, metalness: 0.15, transparent: true, opacity: light ? 1 : 0.86 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, FRONT - BACK).rotateX(-Math.PI / 2), floorMat);
  floor.position.set(0, 0, (FRONT + BACK) / 2);
  floor.receiveShadow = true;
  g.add(floor);

  // Walls.
  const wallTex = blocks();
  const wall = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.9, metalness: 0.05 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, H), wall);
  back.position.set(0, H / 2, BACK);
  g.add(back);
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(FRONT - BACK, H), wall);
    side.rotation.y = -s * Math.PI / 2;
    side.position.set(s * W, H / 2, (FRONT + BACK) / 2);
    g.add(side);
  }
  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, H), wall);
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(0, H / 2, FRONT);
  g.add(frontWall);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, FRONT - BACK), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 1 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, H, (FRONT + BACK) / 2);
  g.add(ceiling);

  // Dark skirting band and a steel dado rail on the back wall.
  box(g, [W * 2, 0.9, 0.04], metal(0x14161a, 0.7, 0.4), [0, 0.45, BACK + 0.02]);
  box(g, [W * 2, 0.06, 0.06], metal(0x8c949b, 0.35, 0.9), [0, 0.92, BACK + 0.03]);

  // Neon brand sign on the back wall.
  const signTex = sign();
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.1), new THREE.MeshBasicMaterial({ map: signTex, transparent: true, toneMapped: false }));
  signMesh.position.set(0, 3.15, BACK + 0.05);
  g.add(signMesh);
  const neon = new THREE.Mesh(new THREE.BoxGeometry(W * 1.6, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x1fd673).multiplyScalar(2.2) }));
  neon.position.set(0, 1.25, BACK + 0.05);
  g.add(neon);

  // Roller door on the right wall.
  for (let i = 0; i < 24; i++) box(g, [0.04, 0.2, 4.4], metal(0x6a717a, 0.55, 0.7), [W - 0.03, 0.1 + i * 0.19, -2]);
  box(g, [0.08, 4.8, 0.12], metal(0x2b2f35, 0.5, 0.6), [W - 0.04, 2.4, -4.25]);
  box(g, [0.08, 4.8, 0.12], metal(0x2b2f35, 0.5, 0.6), [W - 0.04, 2.4, 0.25]);

  // Ceiling beams and strip lights (they light the car and show up in its reflections).
  for (const z of [-7, -4, -1, 2, 5]) box(g, [W * 2, 0.3, 0.25], metal(0x0f1114, 0.7, 0.5), [0, H - 0.15, z]);
  const tube = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff1d8).multiplyScalar(3.2) });
  const tubePositions = [[-2.4, -3], [2.4, -3], [-2.4, 0], [2.4, 0], [-2.4, 3], [2.4, 3], [0, -6.5]];
  for (const [x, z] of tubePositions) box(g, [0.18, 0.05, 3.2], tube, [x, H - 0.34, z]);
  for (const [x, z] of [[-2.4, -1.5], [2.4, -1.5], [0, 1.5]]) {
    box(g, [2.4, 0.04, 0.3], tube, [x, H - 0.34, z]).rotation.y = Math.PI / 2;
  }
  lights.push({ x: 0, z: 0 });

  // Props.
  const chest = toolChest();
  chest.position.set(-6.2, 0, BACK + 0.5);
  g.add(chest);
  const benchMesh = bench();
  benchMesh.position.set(-3.4, 0, BACK + 0.6);
  g.add(benchMesh);
  const pegs = pegboard();
  pegs.position.set(-3.4, 2.1, BACK + 0.03);
  g.add(pegs);
  const fluids = shelf();
  fluids.position.set(3.6, 0, BACK + 0.45);
  g.add(fluids);
  const stack = tyreStack(5);
  stack.position.set(6.4, 0, -6.6);
  g.add(stack);
  const stack2 = tyreStack(3);
  stack2.position.set(7.2, 0, -5.9);
  g.add(stack2);
  for (const [x, z, c] of [[-7.6, -6.4, 0x1c4fa8], [-7.6, -5.6, 0xb3121e], [-7.0, -5.9, 0x2a2e33]]) {
    const b = barrel(c);
    b.position.set(x, 0, z);
    g.add(b);
  }

  // Floor marking around the car bay, and a drain.
  const yellow = metal(0xf2c230, 0.7, 0);
  for (const [w, d, x, z] of [[7, 0.1, 0, -4.2], [7, 0.1, 0, 4.2], [0.1, 8.5, -3.5, 0], [0.1, 8.5, 3.5, 0]]) box(g, [w, 0.004, d], yellow, [x, 0.003, z]);
  box(g, [0.9, 0.006, 0.5], metal(0x0a0a0a, 0.5, 0.8), [-5.5, 0.004, 1.5]);

  return { group: g, fluids };
}
