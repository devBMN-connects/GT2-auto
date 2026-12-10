// Every clickable zone of the car and the parts that belong to it.
import * as THREE from "three";
import {
  metal, mesh, box, cylX, cylY, cylZ, extrude, TAU, GREEN,
  buildEngine, buildTransmission, buildTurbo, buildIntercooler, buildRadiator, buildAcCompressor, buildEcu,
  buildAirFilter, buildBrakeBooster, buildCoolantTank, buildStrut, buildExhaust, buildBottles, buildTreatments, buildRoofBox,
} from "../scene/models";
import { buildWheel } from "./car";

const chrome = () => metal(0xc9d0d6, 0.2, 1);
const dark = () => metal(0x0c0d10, 0.5, 0.4);

// ---------------------------------------------------------------- new part models (about 1 unit across)
function lampUnit() {
  const g = new THREE.Group();
  box(g, [1, 0.4, 0.34], dark(), [0, 0, -0.1]);
  const blade = new THREE.Shape();
  blade.moveTo(-0.5, -0.06); blade.lineTo(0.5, 0.2); blade.lineTo(0.46, 0.04); blade.lineTo(-0.44, -0.18); blade.closePath();
  mesh(g, extrude(blade, 0.06, 0.012), new THREE.MeshBasicMaterial({ color: 0xb9ecff }), [0, 0, 0.08]);
  mesh(g, cylZ(0.11, 0.08, 28), dark(), [-0.22, -0.02, 0.1]);
  mesh(g, new THREE.TorusGeometry(0.115, 0.014, 8, 32), chrome(), [-0.22, -0.02, 0.15]);
  mesh(g, cylZ(0.07, 0.05, 24), metal(0x9fb4c4, 0.05, 1), [-0.22, -0.02, 0.15]);
  box(g, [0.8, 0.03, 0.04], new THREE.MeshBasicMaterial({ color: 0xffffff }), [0.05, 0.1, 0.12]).rotation.z = 0.26;
  return g;
}

function fogLamp() {
  const g = new THREE.Group();
  mesh(g, cylZ(0.3, 0.2, 36), dark());
  mesh(g, new THREE.TorusGeometry(0.28, 0.03, 10, 40), chrome(), [0, 0, 0.1]);
  mesh(g, cylZ(0.24, 0.04, 36), new THREE.MeshBasicMaterial({ color: 0xeaf6ff }), [0, 0, 0.1]);
  mesh(g, cylZ(0.08, 0.06, 20), metal(0xc9d0d6, 0.2, 1), [0, 0, 0.13]);
  return g;
}

function bumperCover() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-1.1, 0.12); s.quadraticCurveTo(-1.15, -0.05, -0.95, -0.1); s.lineTo(0.95, -0.1);
  s.quadraticCurveTo(1.15, -0.05, 1.1, 0.12); s.quadraticCurveTo(0.9, 0.2, 0.0, 0.2); s.quadraticCurveTo(-0.9, 0.2, -1.1, 0.12);
  mesh(g, extrude(s, 0.35, 0.03).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.25, metalness: 0.6, clearcoat: 1 }));
  box(g, [1.4, 0.1, 0.05], dark(), [0, 0.0, 0.22]);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) box(g, [0.02, 0.16, 0.04], chrome(), [side * (0.75 + i * 0.07), 0.0, 0.2]);
  box(g, [1.6, 0.02, 0.06], new THREE.MeshBasicMaterial({ color: 0xe8edf1 }), [0, -0.1, 0.18]);
  return g;
}

function grille() {
  const g = new THREE.Group();
  box(g, [1.2, 0.5, 0.06], dark());
  const hex = cylZ(0.065, 0.04, 6);
  const m = metal(0x6e767d, 0.35, 0.8);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) mesh(g, hex, m, [-0.5 + c * 0.145 + (r % 2) * 0.07, -0.18 + r * 0.12, 0.04]);
  for (const [w, h, x, y] of [[1.26, 0.03, 0, 0.26], [1.26, 0.03, 0, -0.26], [0.03, 0.55, -0.62, 0], [0.03, 0.55, 0.62, 0]]) box(g, [w, h, 0.07], chrome(), [x, y, 0.02]);
  return g;
}

function brakeKit() {
  const g = new THREE.Group();
  mesh(g, cylX(0.5, 0.08, 56), metal(0x9aa2a9, 0.35, 0.9));
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    mesh(g, cylX(0.018, 0.1, 8), dark(), [0, Math.sin(a) * 0.36, Math.cos(a) * 0.36]);
  }
  mesh(g, cylX(0.2, 0.16, 36), metal(0x6e767d, 0.35, 0.9), [-0.06, 0, 0]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    mesh(g, cylX(0.03, 0.14, 10), chrome(), [-0.1, Math.sin(a) * 0.13, Math.cos(a) * 0.13]);
  }
  box(g, [0.22, 0.34, 0.24], metal(0xb3121e, 0.28, 0.55), [0.0, 0.43, 0.05]);
  box(g, [0.06, 0.2, 0.18], metal(0x3a3530, 0.9, 0.2), [0.1, 0.43, 0.05]);
  box(g, [0.06, 0.2, 0.18], metal(0x3a3530, 0.9, 0.2), [-0.1, 0.43, 0.05]);
  return g;
}

function steeringRack() {
  const g = new THREE.Group();
  const alu = metal(0xaeb6bd, 0.35, 0.85);
  mesh(g, cylX(0.07, 1.3, 24), alu);
  mesh(g, cylX(0.1, 0.4, 24), metal(0x15181c, 0.6, 0.3), [-0.45, 0, 0]);
  mesh(g, cylX(0.1, 0.4, 24), metal(0x15181c, 0.6, 0.3), [0.45, 0, 0]);
  mesh(g, cylY(0.07, 0.3, 20), alu, [0.2, 0.18, 0]);
  mesh(g, cylY(0.025, 0.4, 12), chrome(), [0.2, 0.45, 0]);
  for (const s of [-1, 1]) {
    mesh(g, cylX(0.02, 0.5, 10), chrome(), [s * 0.9, 0, 0]);
    mesh(g, new THREE.SphereGeometry(0.045, 16, 12), metal(0x15181c, 0.4, 0.5), [s * 1.15, 0, 0]);
  }
  return g;
}

function mirror() {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.25, metalness: 0.6, clearcoat: 1 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), paint);
  body.scale.set(1.2, 0.8, 0.55);
  g.add(body);
  box(g, [0.5, 0.3, 0.02], metal(0xa9c0d1, 0.04, 1), [0, 0, 0.17]);
  box(g, [0.3, 0.07, 0.07], dark(), [-0.4, -0.05, -0.05]);
  box(g, [0.1, 0.03, 0.03], new THREE.MeshBasicMaterial({ color: 0xffb02e }), [0.2, 0.18, 0.2]);
  return g;
}

function doorHandle() {
  const g = new THREE.Group();
  box(g, [0.7, 0.12, 0.05], new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.25, metalness: 0.6, clearcoat: 1 }));
  box(g, [0.55, 0.08, 0.05], chrome(), [0, 0, 0.05]);
  mesh(g, cylZ(0.035, 0.04, 16), dark(), [0.3, 0, 0.0]);
  return g;
}

function fender() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.9, -0.3); s.lineTo(-0.9, 0.25); s.quadraticCurveTo(-0.5, 0.4, 0.0, 0.38); s.quadraticCurveTo(0.6, 0.35, 0.9, 0.1);
  s.lineTo(0.9, -0.3); s.lineTo(0.46, -0.3); s.absarc(0, -0.3, 0.46, 0, Math.PI, false); s.lineTo(-0.9, -0.3);
  mesh(g, extrude(s, 0.04, 0.012), new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.22, metalness: 0.6, clearcoat: 1, side: THREE.DoubleSide }));
  mesh(g, new THREE.TorusGeometry(0.47, 0.02, 8, 36, Math.PI), dark(), [0, -0.3, 0.03]);
  return g;
}

function seat() {
  const g = new THREE.Group();
  const lea = metal(0x2a2d32, 0.55, 0.15);
  const stitch = new THREE.MeshBasicMaterial({ color: 0xe8edf1 });
  box(g, [0.5, 0.12, 0.5], lea, [0, 0, 0.0]);
  box(g, [0.5, 0.62, 0.12], lea, [0, 0.36, -0.28]).rotation.x = -0.16;
  box(g, [0.26, 0.17, 0.1], lea, [0, 0.78, -0.33]);
  for (const x of [-0.14, 0.14]) box(g, [0.012, 0.5, 0.005], stitch, [x, 0.36, -0.215]).rotation.x = -0.16;
  box(g, [0.52, 0.05, 0.54], metal(0x15171a, 0.6, 0.3), [0, -0.08, 0]);
  return g;
}

function steeringWheel() {
  const g = new THREE.Group();
  const lea = metal(0x0c0d10, 0.5, 0.3);
  mesh(g, new THREE.TorusGeometry(0.4, 0.05, 16, 56), lea);
  mesh(g, cylZ(0.12, 0.08, 28), lea);
  for (const a of [Math.PI, 0, -Math.PI / 2]) {
    const s = box(g, [0.34, 0.05, 0.04], lea, [Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0]);
    s.rotation.z = a;
  }
  box(g, [0.1, 0.03, 0.02], new THREE.MeshBasicMaterial({ color: 0x6fd6ff }), [0, -0.0, 0.05]);
  box(g, [0.03, 0.03, 0.18], metal(0xc9d0d6, 0.2, 1), [0, 0, 0.0]).visible = false;
  return g;
}

function screenUnit() {
  const g = new THREE.Group();
  box(g, [1.0, 0.62, 0.05], dark());
  box(g, [0.94, 0.56, 0.01], new THREE.MeshBasicMaterial({ color: 0x0b3a52 }), [0, 0, 0.03]);
  box(g, [0.7, 0.04, 0.012], new THREE.MeshBasicMaterial({ color: 0x6fd6ff }), [0, 0.15, 0.04]);
  box(g, [0.5, 0.03, 0.012], new THREE.MeshBasicMaterial({ color: 0x1fd673 }), [-0.1, 0.0, 0.04]);
  box(g, [0.6, 0.03, 0.012], new THREE.MeshBasicMaterial({ color: 0xffffff }), [-0.05, -0.12, 0.04]);
  return g;
}

function floorMat() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.3, -0.45); s.lineTo(0.3, -0.45); s.lineTo(0.34, 0.2); s.lineTo(0.2, 0.45); s.lineTo(-0.2, 0.45); s.lineTo(-0.34, 0.2); s.closePath();
  mesh(g, extrude(s, 0.03, 0.01).rotateX(-Math.PI / 2), metal(0x15171a, 0.95, 0.05));
  for (let i = -3; i <= 3; i++) box(g, [0.012, 0.012, 0.8], metal(0x2a2d32, 0.9, 0.05), [i * 0.07, 0.025, 0]);
  box(g, [0.5, 0.012, 0.014], new THREE.MeshBasicMaterial({ color: 0xe8edf1 }), [0, 0.03, -0.42]);
  return g;
}

function crossBars() {
  const g = new THREE.Group();
  for (const z of [-0.5, 0.5]) {
    box(g, [1.4, 0.05, 0.07], metal(0x9aa2a9, 0.3, 0.9), [0, 0, z]);
    for (const x of [-0.6, 0.6]) box(g, [0.1, 0.1, 0.12], dark(), [x, -0.06, z]);
  }
  return g;
}

function aerial() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.3, 0); s.quadraticCurveTo(-0.1, 0.05, 0.05, 0.18); s.lineTo(0.3, 0.2); s.lineTo(0.3, 0); s.closePath();
  mesh(g, extrude(s, 0.07, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.25, metalness: 0.6, clearcoat: 1 }));
  mesh(g, cylZ(0.015, 0.2, 8), chrome(), [0.2, 0.22, 0]).rotation.x = Math.PI / 2;
  return g;
}

function tailLamp() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.5, -0.1); s.lineTo(0.5, 0.0); s.lineTo(0.5, 0.18); s.lineTo(-0.5, 0.06); s.closePath();
  mesh(g, extrude(s, 0.12, 0.015), metal(0x120406, 0.2, 0.3));
  box(g, [0.95, 0.05, 0.04], new THREE.MeshBasicMaterial({ color: 0xff2230 }), [0, 0.05, 0.07]).rotation.z = 0.08;
  box(g, [0.5, 0.04, 0.04], new THREE.MeshBasicMaterial({ color: 0xff9aa2 }), [0.2, -0.03, 0.07]);
  return g;
}

function muffler() {
  const g = new THREE.Group();
  const steel = metal(0xaab2b9, 0.3, 0.9);
  mesh(g, new THREE.CapsuleGeometry(0.17, 0.9, 12, 28).rotateZ(Math.PI / 2), steel);
  mesh(g, cylX(0.05, 0.5, 16), steel, [-0.8, 0, 0]);
  for (const z of [-0.1, 0.1]) mesh(g, cylX(0.06, 0.4, 20), chrome(), [0.7, 0, z]);
  for (const x of [-0.35, 0.35]) box(g, [0.04, 0.2, 0.04], dark(), [x, 0.2, 0]);
  return g;
}

function fuelTank() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.55, 0); s.lineTo(0.55, 0); s.lineTo(0.5, 0.22); s.lineTo(0.2, 0.28); s.lineTo(-0.2, 0.28); s.lineTo(-0.5, 0.22); s.closePath();
  mesh(g, extrude(s, 0.9, 0.04).rotateX(0), metal(0x20252a, 0.5, 0.6), [0, 0, 0]);
  for (const x of [-0.3, 0.3]) box(g, [0.05, 0.3, 0.96], metal(0xaab2b9, 0.35, 0.9), [x, 0.15, 0]);
  mesh(g, cylX(0.05, 0.4, 14).rotateZ(Math.PI / 2), dark(), [0.35, 0.34, 0.3]);
  mesh(g, cylY(0.12, 0.05, 28), metal(0x9aa2a9, 0.35, 0.9), [-0.1, 0.3, 0]);
  return g;
}

// ---------------------------------------------------------------- zones and items
const BAY = (x, y, z) => [x * 0.38, 0.3 + (y + 1.0) * 0.38, 1.5 + z * 0.38];
// A missing file shows "Photo coming soon"; add it to public/bonnet/ and it appears.
const BAY_PHOTOS = { engine: "engine", transmission: "gear-box", turbo: "turbocharger", intercooler: "intercooler", radiator: "radiator", ac: "ac-compressor", ecu: "ecu-fuse-box", airbox: "air-filter", brakes: "brake-booster", coolant: "coolant-tank" };
const bayItem = (key, name, category, text, build, old, display = 0.95) => ({ key, photo: `/bonnet/${BAY_PHOTOS[key]}.jpg`, name, category, text, build, anchor: BAY(...old), home: 0.38, display });

export const ZONES = [
  {
    key: "bay", label: "Engine bay", pin: [0, 1.0, 1.5], title: "Under the bonnet",
    text: "Pick a part and ask us about it on WhatsApp.",
    camera: [2.0, 2.65, 4.35], target: [0, 0.95, 1.35], grid: { pull: 0.4, lift: 1.1, gap: 0.78, cols: 5 }, bonnet: true, popup: true,
    items: [
      bayItem("engine", "Engine parts", "Engine Parts", "Gaskets, belts, plugs, coils and alternators.", buildEngine, [0, -0.39, -0.05], 0.95),
      bayItem("transmission", "Gearbox", "Transmission & Gearbox", "Gearboxes, clutches and driveshafts.", buildTransmission, [-0.95, -0.6, 0.12], 0.9),
      bayItem("turbo", "Turbocharger", "Performance & Tuning", "Turbos, actuators and charge pipes.", buildTurbo, [1.1, -0.62, 0.2], 0.9),
      bayItem("intercooler", "Intercooler", "Performance & Tuning", "Intercoolers and boost pipes.", buildIntercooler, [0, -0.8, 1.48], 0.55),
      bayItem("radiator", "Radiator", "Cooling System", "Radiators, fans, hoses and water pumps.", buildRadiator, [0, -0.38, 1.28], 0.5),
      bayItem("ac", "A/C compressor", "Air Conditioning", "Compressors, condensers and hoses.", buildAcCompressor, [-0.6, -0.8, 0.72], 1.0),
      bayItem("ecu", "ECU & fuse box", "Electrical & Electronic Parts", "Engine computers, relays, fuses and sensors.", buildEcu, [0.15, -0.88, -1.1], 0.9),
      bayItem("airbox", "Air filter", "Filters & Fluids", "Air, oil, cabin and fuel filters.", buildAirFilter, [1.1, -0.8, -1.05], 0.75),
      bayItem("brakes", "Brake booster", "Brake System", "Boosters, master cylinders and brake lines.", buildBrakeBooster, [-0.55, -0.15, -1.5], 0.9),
      bayItem("coolant", "Coolant tank", "Cooling System", "Expansion tanks, caps and coolant.", buildCoolantTank, [-1.25, -0.78, -1.05], 1.0),
    ],
  },
  {
    key: "front", label: "Front end", pin: [0, 0.62, 2.46], title: "Front end",
    text: "Lamps, bumper and grille parts for the nose of the car.",
    camera: [2.75, 1.20, 6.12], target: [0, 0.55, 2.2], grid: { pull: 0.5, lift: 0.15, gap: 0.8, cols: 4 }, popup: true,
    items: [
      { key: "headlamp", photo: "/front-end/headlamp.jpg", name: "Headlamp", category: "Lighting System", text: "LED and xenon headlamps, left or right.", build: lampUnit, anchor: [0.7, 0.64, 2.4], home: 0.3, display: 0.55 },
      { key: "foglamp", photo: "/front-end/fog-lamp.jpg", name: "Fog lamp", category: "Lighting System", text: "Fog lamps, bulbs and indicators.", build: fogLamp, anchor: [0.95, 0.36, 2.3], home: 0.16, display: 0.4 },
      { key: "bumper", photo: "/front-end/bumper.jpg", name: "Front bumper", category: "Body & Exterior Parts", text: "Bumper covers, splitters and trim.", build: bumperCover, anchor: [0, 0.4, 2.42], home: 0.35, display: 0.5 },
      { key: "grille", photo: "/front-end/grille.jpg", name: "Grille & intake", category: "Body & Exterior Parts", text: "Grilles, intake panels and badges.", build: grille, anchor: [0, 0.45, 2.44], home: 0.3, display: 0.55 },
    ],
  },
  {
    key: "wheels", label: "Wheels & brakes", pin: [0.85, 0.42, 1.5], title: "Wheels, brakes and suspension",
    text: "The parts around the wheel: brakes, suspension and steering.",
    camera: [4.91, 1.23, 4.40], target: [0.7, 0.5, 1.5], grid: { pull: 0.5, lift: 0.15, gap: 0.72, cols: 4 },
    popup: true,
    items: [
      { key: "wheel", photo: "/wheel/alloy-wheel.jpg", name: "Alloy wheel", category: "Car Accessories", text: "Alloy wheels, tyres and centre caps.", build: () => buildWheel(1), anchor: [0.78, 0.36, 1.5], home: 1, display: 1.15 },
      { key: "brakekit", photo: "/wheel/brake-disk.jpg", name: "Brake disc & caliper", category: "Brake System", text: "Discs, pads, calipers and brake fluid.", build: brakeKit, anchor: [0.7, 0.36, 1.5], home: 0.45, display: 0.8 },
      { key: "strut", photo: "/wheel/strut-and-spring.jpg", name: "Strut & spring", category: "Suspension & Steering", text: "Struts, coil springs, arms and bushes.", build: buildStrut, anchor: [0.5, 0.55, 1.15], home: 0.2, display: 0.55 },
      { key: "rack", photo: "/wheel/steerin-rack.jpg", name: "Steering rack", category: "Suspension & Steering", text: "Steering racks, tie rods and joints.", build: steeringRack, anchor: [0, 0.32, 1.35], home: 0.4, display: 0.55 },
    ],
  },
  {
    key: "body", label: "Body panels", pin: [0.96, 0.75, -0.3], title: "Body and exterior",
    text: "Panels, mirrors and trim along the side of the car.",
    camera: [5.40, 1.38, 0.34], target: [0.9, 0.8, -0.1], grid: { pull: 0.5, lift: 0.15, gap: 0.8, cols: 3 },
    popup: true,
    items: [
      { key: "mirror", photo: "/body-exterior/door-mirror.jpg", name: "Door mirror", category: "Body & Exterior Parts", text: "Mirrors, glass and indicator repeaters.", build: mirror, anchor: [1.05, 0.98, 0.3], home: 0.2, display: 0.5 },
      { key: "handle", photo: "/body-exterior/door-handle.jpg", name: "Door handle", category: "Body & Exterior Parts", text: "Door handles, locks and seals.", build: doorHandle, anchor: [0.95, 0.8, -0.12], home: 0.25, display: 0.55 },
      { key: "fender", photo: "/body-exterior/wing-panel.webp", name: "Wing panel", category: "Body & Exterior Parts", text: "Wings, bonnets, doors and trim.", build: fender, anchor: [0.9, 0.7, 1.5], home: 0.4, display: 0.6 },
    ],
  },
  {
    key: "cabin", label: "Cabin", pin: [0, 1.15, 0.45], title: "Interior",
    text: "Seats, steering wheel and the cabin accessories.",
    camera: [4.21, 3.20, 3.91], target: [0, 0.95, -0.3], grid: { pull: 0.5, lift: 0.15, gap: 0.8, cols: 4 },
    popup: true,
    items: [
      { key: "seat", photo: "/cabin/seat.jpg", name: "Seat", category: "Interior Accessories", text: "Seats, seat covers and trim.", build: seat, anchor: [-0.4, 0.6, -0.25], home: 0.8, display: 0.9 },
      { key: "wheelcover", photo: "/cabin/steering-wheel.jpg", name: "Steering wheel", category: "Interior Accessories", text: "Steering wheels and covers.", build: steeringWheel, anchor: [0.38, 0.98, 0.12], home: 0.4, display: 0.5 },
      { key: "screen", photo: "/cabin/car-display-unit.jpg", name: "Display unit", category: "Interior Accessories", text: "Screens, trims and cabin electronics.", build: screenUnit, anchor: [0, 1.0, 0.22], home: 0.4, display: 0.55 },
      { key: "mat", photo: "/cabin/floor-mats.webp", name: "Floor mats", category: "Interior Accessories", text: "Floor mats and boot liners.", build: floorMat, anchor: [0, 0.31, -0.5], home: 0.8, display: 0.9 },
    ],
  },
  {
    key: "roof", label: "Roof", pin: [0, 1.5, -0.55], title: "Roof and accessories",
    text: "Roof boxes, racks and other everyday accessories.",
    camera: [3.77, 4.15, 3.42], target: [0, 1.4, -0.5], grid: { pull: 0.5, lift: 0.15, gap: 0.9, cols: 3 },
    popup: true,
    items: [
      { key: "roofbox", photo: "/roof/roof-box.png", name: "Roof box", category: "Car Accessories", text: "Roof boxes, racks and bike carriers.", build: buildRoofBox, anchor: [0, 1.5, -0.5], home: 0.3, display: 0.55 },
      { key: "bars", photo: "/roof/cross-bars.jpg", name: "Cross bars", category: "Car Accessories", text: "Cross bars and roof rails.", build: crossBars, anchor: [0, 1.46, -0.5], home: 0.55, display: 0.65 },
      { key: "aerial", photo: "/roof/shark-fin-aerals.avif", name: "Shark-fin aerial", category: "Electrical & Electronic Parts", text: "Aerials, antennas and receivers.", build: aerial, anchor: [0, 1.46, -0.8], home: 0.2, display: 0.5 },
    ],
  },
  {
    key: "rear", label: "Rear & underside", pin: [0, 0.8, -2.46], title: "Rear and underside",
    text: "Tail lamps, exhaust and fuel system parts.",
    camera: [-3.48, 1.93, -6.88], target: [0, 0.55, -2.1], grid: { pull: 0.5, lift: 0.15, gap: 0.85, cols: 4 },
    popup: true,
    items: [
      { key: "taillamp", photo: "/rear/tail-lamp.jpg", name: "Tail lamp", category: "Lighting System", text: "Tail lamps, brake lights and bulbs.", build: tailLamp, anchor: [0.78, 0.8, -2.44], home: 0.3, display: 0.55 },
      { key: "muffler", photo: "/rear/exaust-and-muffler.jpg", name: "Exhaust & muffler", category: "Fuel & Exhaust System", text: "Mufflers, pipes and catalytic converters.", build: muffler, anchor: [0.3, 0.25, -2.0], home: 0.4, display: 0.55 },
      { key: "manifold", photo: "/rear/manifold-and-fuel-rail.jpg", name: "Manifold & fuel rail", category: "Fuel & Exhaust System", text: "Exhaust manifolds, fuel rails and injectors.", build: buildExhaust, anchor: [0, 0.4, 1.2], home: 0.3, display: 0.5 },
      { key: "tank", photo: "/rear/fuel-tank.jpg", name: "Fuel tank", category: "Fuel & Exhaust System", text: "Fuel tanks, pumps and filters.", build: fuelTank, anchor: [0, 0.3, -1.5], home: 0.5, display: 0.7 },
    ],
  },
  {
    key: "fluids", label: "Oils & fluids shelf", pin: [3.6, 1.45, -8.45], title: "Oils and treatments",
    text: "Engine oils, fuel additives and engine treatments from the workshop shelf.",
    camera: [2.8, 1.8, -5.2], target: [3.6, 1.3, -8.4], grid: { pull: 1.2, lift: 0.0, gap: 0.8, cols: 3 }, world: true,
    popup: true,
    items: [
      { key: "oil", photo: "/assets/categories/engine-oils.jpg", name: "Engine oil", category: "Engine Oils & Fuel Treatments", text: "Engine oils and fuel additives.", build: buildBottles, anchor: [3.1, 1.3, -8.4], home: 0.85, display: 1.3 },
      { key: "flush", photo: "/assets/categories/engine-treatments.jpg", name: "Engine treatments", category: "Engine Treatments", text: "Flushes, cleaners and stop-leak.", build: buildTreatments, anchor: [3.6, 1.9, -8.4], home: 1.0, display: 1.7 },
    ],
  },
];

export const ZONE_BY_KEY = Object.fromEntries(ZONES.map((z) => [z.key, z]));
export { GREEN };
