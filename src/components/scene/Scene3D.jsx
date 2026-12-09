"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { GREEN, MODELS } from "./models";
import { PARTS } from "./data";

const BACKGROUND = 0x05070a;
// Dragging that starts on any of these is theirs, not the model's.
const CONTROLS = "a, button, input, select, textarea, label, header, footer, .finder, .shot, .category, .step, .chapter-card, .hero-panel";

/**
 * Where the model should be for each part of the page. cx, cy, w and h are
 * fractions of the screen: its centre and the box it should fit inside.
 */
function stations(page, state, narrow) {
  const height = window.innerHeight;
  const width = document.documentElement.clientWidth;
  const at = (el) => {
    const box = el.getBoundingClientRect();
    return Math.max(0, box.top + window.scrollY + box.height / 2 - height / 2);
  };
  const list = [];

  const slot = page.querySelector(".hero-slot");
  if (slot) {
    const box = slot.getBoundingClientRect();
    const top = box.top + window.scrollY; // where it sits before any scrolling
    list.push({
      at: 0, cx: (box.left + box.width / 2) / width, cy: (top + box.height / 2) / height,
      w: (box.width / width) * 1.18, h: (box.height / height) * 1.18,
      rx: 0.4, ry: -0.6, explode: state.explode, focus: null, mark: state.selected, ghost: 0.55, alpha: 1,
    });
  }

  page.querySelectorAll("[data-chapter]").forEach((el, i) => {
    const part = PARTS[i];
    list.push({
      at: at(el),
      cx: narrow ? 0.5 : 0.7, cy: narrow ? 0.34 : 0.55,
      w: narrow ? 0.86 : 0.46, h: narrow ? 0.4 : 0.66,
      rx: part.view[0], ry: part.view[1], explode: 1, focus: part.key, mark: part.key, ghost: 0.07, alpha: 1,
    });
  });

  // Behind the rest of the page the model is a faint, slowly turning backdrop.
  const rest = { cx: narrow ? 0.5 : 0.78, cy: 0.5, w: narrow ? 1 : 0.6, h: 0.8, focus: null, mark: null, ghost: 1 };
  const finder = page.querySelector(".finder-section");
  if (finder) list.push({ ...rest, at: at(finder), rx: 0.45, ry: -1.1, explode: 0.55, alpha: 0.3 });
  const last = page.querySelector(":scope > section:last-of-type");
  if (last) list.push({ ...rest, at: at(last), rx: 0.3, ry: -0.2, explode: 0, alpha: 0.55 });

  return list;
}

/** The two stations either side of the scroll position, and the mix between them. */
function locate(list, y) {
  let i = 0;
  while (i < list.length - 2 && y > list[i + 1].at) i++;
  const a = list[i];
  const b = list[Math.min(i + 1, list.length - 1)];
  const raw = b.at > a.at ? THREE.MathUtils.clamp((y - a.at) / (b.at - a.at), 0, 1) : 0;
  // Dwell on each station, then move briskly to the next.
  return { a, b, t: THREE.MathUtils.smoothstep(raw, 0.22, 0.78) };
}

/** The full-screen 3D scene behind the home page. */
export default function Scene3D({ selected, explode, onPick, onTouched }) {
  const host = useRef(null);
  const live = useRef({ selected, explode, onPick, onTouched });

  useEffect(() => {
    live.current = { selected, explode, onPick, onTouched };
  });

  useEffect(() => {
    const box = host.current;
    const page = box.parentElement;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return undefined; // no WebGL: the page keeps its plain dark background
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = window.matchMedia("(max-width: 900px)").matches; // phones skip the glow pass
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.5 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BACKGROUND);
    scene.fog = new THREE.Fog(BACKGROUND, 18, 46);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = environment.texture;

    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(3, 5, 6);
    const rim = new THREE.DirectionalLight(GREEN, 2.2);
    rim.position.set(-6, 1, -3);
    const cool = new THREE.DirectionalLight(0x4da3ff, 1.1);
    cool.position.set(6, -2, -4);
    const torch = new THREE.PointLight(0xffffff, 22, 16, 2); // follows the mouse
    scene.add(key, rim, cool, torch);

    const floor = new THREE.GridHelper(90, 60, GREEN, 0x1d3a2c);
    floor.position.y = -3.4;
    floor.material.transparent = true;
    floor.material.opacity = 0.28;
    scene.add(floor);

    const dots = new Float32Array(700 * 3);
    for (let i = 0; i < dots.length; i += 3) {
      // A fixed scatter, so it looks the same on every visit.
      const n = i / 3 + 1;
      dots[i] = ((n * 0.7548776) % 1) * 36 - 18;
      dots[i + 1] = ((n * 0.5698402) % 1) * 20 - 6;
      dots[i + 2] = ((n * 0.3819660) % 1) * -22 + 4;
    }
    const dust = new THREE.Points(
      new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dots, 3)),
      new THREE.PointsMaterial({ color: GREEN, size: 0.045, transparent: true, opacity: 0.7 })
    );
    scene.add(dust);

    const rig = new THREE.Group(); // moves and turns the whole assembly
    scene.add(rig);

    const ringMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(GREEN).multiplyScalar(2.4), transparent: true, opacity: 0.8 });
    const rings = [
      [2.75, 0.012, Math.PI * 1.35],
      [3.05, 0.007, Math.PI * 0.6],
    ].map(([radius, tube, arc]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 160, arc), ringMaterial);
      rig.add(ring);
      return ring;
    });

    const parts = MODELS.map((spec) => {
      const group = spec.build();
      const bounds = new THREE.Box3().setFromObject(group);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const materials = new Set();
      group.traverse((o) => {
        if (!o.isMesh) return;
        o.userData.key = spec.key;
        materials.add(o.material);
      });
      materials.forEach((m) => {
        m.emissive.setHex(GREEN);
        m.emissiveIntensity = 0;
        m.transparent = true;
      });
      rig.add(group);
      return { ...spec, group, materials, center, radius: Math.max(size.x, size.y, size.z) / 2, glow: 0, solid: 1 };
    });

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
    let composer = null;
    if (!light) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.34, 0.4, 0.93));
      composer.addPass(new OutputPass());
    }

    let width = 1;
    let height = 1;
    const resize = () => {
      width = box.clientWidth || 1;
      height = box.clientHeight || 1;
      renderer.setSize(width, height);
      composer?.setPixelRatio(renderer.getPixelRatio());
      composer?.setSize(width, height);
      camera.aspect = width / height;
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(box);
    resize();

    // ---- dragging, clicking and hovering (the canvas sits behind the page)
    const user = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    let drag = null;
    const onDown = (e) => {
      if (e.button !== 0 || !page.contains(e.target) || e.target.closest(CONTROLS)) return;
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
    };
    const onMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
      user.y += dx * 0.008;
      user.x = THREE.MathUtils.clamp(user.x + dy * 0.004, -0.6, 0.6);
      if (drag.moved > 6) live.current.onTouched?.();
    };
    const onUp = (e) => {
      if (drag && drag.moved < 6 && e.target.closest(".hero-slot")) {
        const r = box.getBoundingClientRect();
        const ray = new THREE.Raycaster();
        ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
        const hit = ray.intersectObjects(parts.map((p) => p.group), true)[0];
        // The bonnet and body can be hit too (they block what is under them), but are not shop parts.
        if (hit && PARTS.some((p) => p.key === hit.object.userData.key)) live.current.onPick?.(hit.object.userData.key);
      }
      drag = null;
    };
    const onCancel = () => { drag = null; };
    const noSelect = (e) => { if (drag) e.preventDefault(); };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    document.addEventListener("selectstart", noSelect);

    // ---- animation
    const now = { cx: 0.7, cy: 0.5, w: 0.4, h: 0.5, rx: 0.12, ry: -0.78, explode: 0, alpha: 0, reach: 3 };
    const look = new THREE.Vector3();
    const target = new THREE.Vector3();
    const clock = new THREE.Clock();
    let spin = 0;

    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 5);
      const narrow = width <= 900;
      const list = stations(page, live.current, narrow);
      if (!list.length) return;
      const { a, b, t } = locate(list, window.scrollY);
      const mix = (k) => a[k] + (b[k] - a[k]) * t;
      const here = t < 0.5 ? a : b;

      for (const k of ["rx", "ry", "explode", "alpha"]) now[k] += (mix(k) - now[k]) * ease;
      // Follow the hero slot exactly while it scrolls; ease everything else.
      const follow = a.at === 0 && t === 0 ? 1 : ease;
      for (const k of ["cx", "cy", "w", "h"]) now[k] += (mix(k) - now[k]) * follow;
      if (!reduced) spin -= dt * (here.focus ? 0.12 : 0.35);

      for (const part of parts) {
        const marked = here.mark === part.key;
        part.glow += ((marked ? 1 : 0) - part.glow) * ease;
        // The car itself fades back when a part is in focus, so the part shows through.
        const wanted = part.static ? (here.focus && !marked ? 0.12 : 1) : marked || !here.mark ? 1 : here.ghost;
        part.solid += (wanted - part.solid) * ease;
        const pulse = reduced ? 0.12 : 0.1 + Math.sin(time * 3) * 0.06;
        part.materials.forEach((m) => {
          m.emissiveIntensity = part.glow * pulse * (here.focus ? 0.5 : 1);
          m.opacity = part.solid;
          m.depthWrite = part.solid > 0.7;
        });
        part.group.position.set(
          part.home[0] + part.away[0] * now.explode,
          part.home[1] + part.away[1] * now.explode,
          part.home[2] + part.away[2] * now.explode
        );
        if (part.spins) part.group.rotation.z = spin;
        if (part.hinge) part.group.rotation.x = part.hinge * now.explode;
      }

      const sway = reduced ? 0 : Math.sin(time * 0.5) * 0.12;
      rig.rotation.x += (now.rx + user.x - pointer.y * 0.08 - rig.rotation.x) * ease;
      rig.rotation.y += (now.ry + user.y + sway + pointer.x * 0.18 - rig.rotation.y) * ease;

      // Frame either the whole assembly or one part of it.
      const focused = parts.find((p) => p.key === here.focus);
      let reach = 4.3 + now.explode * 0.4; // the whole car, nose to tail
      target.set(0, -0.2 + now.explode * 0.6, -2.2); // the middle of the car
      if (focused) {
        target.copy(focused.center).applyEuler(focused.group.rotation).add(focused.group.position); // follows a hinged part as it swings
        reach = focused.reach ?? focused.radius * 1.2;
      }
      look.lerp(target, ease);
      now.reach += (reach - now.reach) * ease;
      rig.position.copy(look).applyEuler(rig.rotation).negate();

      rings.forEach((ring, i) => {
        ring.position.copy(look);
        ring.scale.setScalar(now.reach / 2.7);
        ring.rotation.z = time * (reduced ? 0 : i ? -0.5 : 0.3) + i * 2;
      });
      ringMaterial.opacity = now.alpha * (here.focus ? 0.85 : 0.5);

      // Put the model in its box on screen and at the right size.
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(
        (now.reach * height) / (half * Math.max(now.h * height, 120)),
        (now.reach * width) / (half * Math.max(now.w * width, 120))
      );
      camera.position.set(0, 0, distance + 0.6);
      camera.setViewOffset(width, height, width * (0.5 - now.cx), height * (0.5 - now.cy), width, height);

      torch.position.set(pointer.x * 5, pointer.y * 3, 4);
      if (!reduced) {
        dust.rotation.y = time * 0.015 + pointer.x * 0.04;
        floor.position.z = (time * 0.6 + window.scrollY * 0.004) % 1.5;
      }
      renderer.domElement.style.opacity = now.alpha.toFixed(3);

      if (composer) composer.render();
      else renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      sizes.disconnect();
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      document.removeEventListener("selectstart", noSelect);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose?.();
      });
      composer?.passes.forEach((pass) => pass.dispose?.());
      composer?.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="backdrop" aria-hidden="true" />;
}
