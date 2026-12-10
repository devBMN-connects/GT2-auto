"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { buildCar } from "./car";
import { loadCar } from "./bmw";
import { buildRoom } from "./room";
import { ZONES, ZONE_BY_KEY } from "./items";

const BASE = { pos: new THREE.Vector3(3.3, 1.5, 4.8), target: new THREE.Vector3(0, 0.72, 0.2) };
const INTRO = new THREE.Vector3(6.6, 2.6, 9.6);
const ease = (t) => t * t * (3 - 2 * t);

/** Which zone did a click land on? */
function classify(hit, car, room) {
  let o = hit.object;
  while (o) {
    if (o === room.fluids) return "fluids";
    if (car.wheels?.includes(o)) return "wheels";
    o = o.parent;
  }
  if (car.zoneOf) return car.zoneOf(hit.object, hit.point);
  const p = car.group.worldToLocal(hit.point.clone());
  if (p.z > 0.88 && p.z < 2.15 && p.y > 0.72 && Math.abs(p.x) < 0.7) return "bay";
  if (p.z > 2.05) return "front";
  if (p.z < -2.0) return "rear";
  if (p.y > 1.36) return "roof";
  if (p.y > 0.98 && p.z > -1.7) return "cabin";
  if (p.y < 0.3) return "rear";
  return "body";
}

export default function WorkshopScene({ zone, item, onZone, onItem, onReady, pinRefs, labelRefs }) {
  const host = useRef(null);
  const live = useRef({ zone, item, onZone, onItem });
  useEffect(() => { live.current = { zone, item, onZone, onItem }; });

  useEffect(() => {
    const box = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return undefined;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const light = window.matchMedia("(max-width: 900px)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.5 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = !light;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    box.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07080a);
    scene.fog = new THREE.Fog(0x07080a, 16, 40);

    // ---- the room, and the light it gives off
    RectAreaLightUniformsLib.init();
    const room = buildRoom({ light });
    scene.add(room.group);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(scene, 0.02);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.85;

    const key = new THREE.SpotLight(0xfff0dc, 200, 30, 0.62, 0.9, 1.6);
    key.position.set(3.5, 6.5, 4.5);
    key.target.position.set(0, 0.4, 0);
    key.castShadow = !light;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0004;
    key.shadow.radius = 4;
    scene.add(key, key.target);
    const rim = new THREE.SpotLight(0x7fb0ff, 120, 30, 0.7, 0.9, 1.6);
    rim.position.set(-5, 4.5, -4.5);
    rim.target.position.set(0, 0.8, 0);
    scene.add(rim, rim.target);
    const fill = new THREE.RectAreaLight(0xfff1d8, 3.2, 6, 2.2);
    fill.position.set(-4.5, 2.4, 3.5);
    fill.lookAt(0, 0.7, 0);
    scene.add(fill);
    const green = new THREE.PointLight(0x1fd673, 18, 9, 2);
    green.position.set(0, 1.3, -7.6);
    scene.add(green);

    if (!light) {
      const mirror = new Reflector(new THREE.PlaneGeometry(18, 16), { textureWidth: 1024, textureHeight: 1024, color: 0x8a8d90, clipBias: 0.003 });
      mirror.rotation.x = -Math.PI / 2;
      mirror.position.set(0, -0.004, -1);
      scene.add(mirror);
    }

    // ---- cinematic atmosphere: drifting dust in the light, faint volumetric beams
    const dustGeo = new THREE.BufferGeometry();
    const DUST = light ? 120 : 420;
    const dp = new Float32Array(DUST * 3);
    for (let i = 0; i < DUST; i++) { dp[i * 3] = (Math.random() - 0.5) * 12; dp[i * 3 + 1] = Math.random() * 4.5; dp[i * 3 + 2] = (Math.random() - 0.5) * 12; }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xfff1d8, size: 0.022, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(dust);
    const beamTex = (() => {
      const c = document.createElement("canvas"); c.width = 4; c.height = 128;
      const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, "rgba(255,240,220,0.5)"); gr.addColorStop(1, "rgba(255,240,220,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 4, 128);
      return new THREE.CanvasTexture(c);
    })();
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 6.8, 40, 1, true).translate(0, -3.4, 0), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    beam.position.copy(key.position);
    beam.lookAt(0, 0.4, 0); beam.rotateX(-Math.PI / 2);
    scene.add(beam);

    // ---- the car
    let car = { group: new THREE.Group(), bonnet: new THREE.Group(), materials: [], wheels: [] };
    scene.add(car.group);
    let carBase = [];
    let disposed = false;
    const swapCar = (next) => {
      if (disposed) return;
      scene.remove(car.group);
      car = next;
      scene.add(car.group);
      carBase = car.materials.map((m) => m.userData.base ?? 1);
    };
    loadCar().then(swapCar).catch(() => swapCar(buildCar()));

    // ---- parts for every zone (hidden until their zone is opened)
    const stage = [];
    const itemMap = new Map();
    for (const z of ZONES) {
      for (const spec of z.items) {
        const holder = new THREE.Group();
        const model = spec.build();
        holder.add(model);
        const mats = new Set();
        model.traverse((o) => {
          if (!o.isMesh) return;
          o.userData.itemKey = spec.key;
          o.castShadow = false;
          const list = Array.isArray(o.material) ? o.material : [o.material];
          list.forEach((m) => { m.transparent = true; m.userData.baseOpacity = m.opacity; mats.add(m); });
        });
        holder.visible = false;
        holder.position.set(...spec.anchor);
        holder.scale.setScalar(spec.home);
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
        const line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: 0x6fd6ff, transparent: true, opacity: 0 }));
        line.visible = false;
        line.frustumCulled = false;
        scene.add(holder, line);
        const entry = { spec, zone: z, holder, mats, line, appear: 0, target: new THREE.Vector3(...spec.anchor), spin: 0 };
        stage.push(entry);
        itemMap.set(spec.key, entry);
      }
    }

    // ---- camera
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
    camera.position.copy(INTRO);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.copy(BASE.target);
    controls.rotateSpeed = 0.6;

    let width = 1;
    let height = 1;
    const resize = () => {
      width = box.clientWidth || 1;
      height = box.clientHeight || 1;
      renderer.setSize(width, height);
      composer?.setPixelRatio(renderer.getPixelRatio());
      composer?.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    let composer = null;
    if (!light) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.12, 0.35, 0.97));
      composer.addPass(new OutputPass());
    }
    const sizes = new ResizeObserver(resize);
    sizes.observe(box);
    resize();

    // ---- state that eases towards where it should be
    const now = { xray: 0, open: 0, shift: 0 };
    let fly = { t: 1, dur: 1, fromPos: camera.position.clone(), toPos: BASE.pos.clone(), fromTarget: controls.target.clone(), toTarget: BASE.target.clone() };
    const startFly = (toPos, toTarget, dur = 1.5) => {
      fly = { t: 0, dur: reduced ? 0.01 : dur, fromPos: camera.position.clone(), toPos: toPos.clone(), fromTarget: controls.target.clone(), toTarget: toTarget.clone() };
    };
    startFly(BASE.pos, BASE.target, reduced ? 0.01 : 3.2);

    let shownZone = null;
    let shownItem = null;
    const up = new THREE.Vector3(0, 1, 0);
    const layout = (zoneSpec) => {
      const cam = new THREE.Vector3(...zoneSpec.camera);
      const tgt = new THREE.Vector3(...zoneSpec.target);
      const dir = tgt.clone().sub(cam).normalize();
      const right = new THREE.Vector3().crossVectors(dir, up).normalize();
      const upv = new THREE.Vector3().crossVectors(right, dir).normalize();
      const g = zoneSpec.grid;
      const centre = tgt.clone().addScaledVector(dir, -g.pull).addScaledVector(upv, g.lift);
      const n = zoneSpec.items.length;
      const rows = Math.ceil(n / g.cols);
      zoneSpec.items.forEach((spec, i) => {
        const row = Math.floor(i / g.cols);
        const inRow = Math.min(g.cols, n - row * g.cols);
        const col = i % g.cols;
        const x = (col - (inRow - 1) / 2) * g.gap;
        const y = -(row - (rows - 1) / 2) * g.gap * 0.95;
        itemMap.get(spec.key).target.copy(centre).addScaledVector(right, x).addScaledVector(upv, y);
      });
    };

    const applyZone = (key, itemKey) => {
      const spec = key ? ZONE_BY_KEY[key] : null;
      if (spec && key !== shownZone) layout(spec);
      if (!spec) startFly(BASE.pos, BASE.target, 1.6);
      else if (itemKey) {
        const it = itemMap.get(itemKey);
        const dir = new THREE.Vector3(...spec.camera).sub(new THREE.Vector3(...spec.target)).normalize();
        startFly(it.target.clone().addScaledVector(dir, 1.6), it.target, 1.0);
      } else startFly(new THREE.Vector3(...spec.camera), new THREE.Vector3(...spec.target), 1.6);
      shownZone = key;
      shownItem = itemKey;
    };

    // ---- clicking and hovering
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let down = null;
    const pick = (e) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const visible = stage.filter((s) => s.holder.visible && s.appear > 0.6).map((s) => s.holder);
      const hitItem = ray.intersectObjects(visible, true)[0];
      if (hitItem) return { item: hitItem.object.userData.itemKey };
      const hit = ray.intersectObjects([car.group, room.fluids], true).find((h) => h.object.visible);
      return hit ? { zone: classify(hit, car, room) } : null;
    };
    const onDown = (e) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 6 || e.target !== renderer.domElement) return;
      const res = pick(e);
      if (!res) return;
      if (res.item) live.current.onItem?.(res.item === live.current.item ? null : res.item);
      else if (res.zone) live.current.onZone?.(res.zone);
    };
    const onMove = (e) => {
      if (down || e.target !== renderer.domElement) return;
      renderer.domElement.style.cursor = pick(e) ? "pointer" : "grab";
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.style.touchAction = "pan-y";

    // ---- animation
    const clock = new THREE.Clock();
    const v = new THREE.Vector3();
    let ready = false;
    let autoDir = 1;
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 4);
      const { zone: zoneKey, item: itemKey } = live.current;
      if (zoneKey !== shownZone || itemKey !== shownItem) applyZone(zoneKey, itemKey);
      const spec = zoneKey ? ZONE_BY_KEY[zoneKey] : null;

      // Camera flight, then free orbit.
      if (fly.t < 1) {
        fly.t = Math.min(1, fly.t + dt / fly.dur);
        const e = ease(fly.t);
        camera.position.lerpVectors(fly.fromPos, fly.toPos, e);
        controls.target.lerpVectors(fly.fromTarget, fly.toTarget, e);
        controls.enabled = false;
      } else {
        controls.enabled = true;
        if (!spec && !reduced) {
          // Slow cinematic drift around the car while nothing is open.
          const az = controls.getAzimuthalAngle();
          if (az > 1.2) autoDir = -1;
          if (az < 0.1) autoDir = 1;
          controls.autoRotate = true;
          controls.autoRotateSpeed = 0.45 * autoDir * -1;
        } else controls.autoRotate = false;
      }
      controls.update();
      if (camera.position.y < 0.2) camera.position.y = 0.2;

      // The bonnet lifts for the engine bay. Zones that fly parts out turn the car see-through;
      // popup zones keep it solid and show photos instead.
      const flyOut = spec && !spec.popup;
      now.xray += ((flyOut ? 1 : 0) - now.xray) * k;
      now.open += ((spec?.bonnet ? 1 : 0) - now.open) * k;
      const wide = width > 900;
      now.shift += ((flyOut && wide ? 0.17 : 0) - now.shift) * k;
      car.bonnet.rotation.x = -0.9 * ease(now.open);
      if (car.bay) car.bay.visible = now.open > 0.01;
      car.materials.forEach((m, i) => {
        const o = carBase[i] * (1 - 0.8 * now.xray);
        m.opacity = o;
        m.transparent = o < 0.999 || carBase[i] < 1;
        m.depthWrite = o > 0.85;
      });

      // Parts fly out of the car into their layout, or back in.
      for (const s of stage) {
        const on = flyOut && s.zone === spec;
        s.appear += ((on ? 1 : 0) - s.appear) * k;
        const e = ease(Math.min(1, s.appear));
        const active = itemKey === s.spec.key;
        s.holder.visible = s.appear > 0.01;
        s.line.visible = s.holder.visible;
        if (!s.holder.visible) continue;
        s.holder.position.lerpVectors(v.set(...s.spec.anchor), s.target, e);
        const bob = reduced ? 0 : Math.sin(time * 1.3 + s.spec.anchor[0] * 3) * 0.012 * e;
        s.holder.position.y += bob;
        const target = s.spec.home + (s.spec.display * (active ? 1.35 : 1) - s.spec.home) * e;
        s.holder.scale.setScalar(target);
        s.spin += dt * (active ? 0.8 : 0.25) * e * (reduced ? 0 : 1);
        s.holder.rotation.y = Math.sin(s.spin) * 0.5;
        s.mats.forEach((m) => { m.opacity = (m.userData.baseOpacity ?? 1) * Math.min(1, s.appear * 1.4); });
        const pos = s.line.geometry.attributes.position;
        pos.setXYZ(0, ...s.spec.anchor);
        pos.setXYZ(1, s.holder.position.x, s.holder.position.y, s.holder.position.z);
        pos.needsUpdate = true;
        s.line.material.opacity = 0.55 * e * (itemKey && !active ? 0.35 : 1);
      }

      // Screen shift (leaves room for the side panel).
      camera.setViewOffset(width, height, width * now.shift, 0, width, height);

      // HTML pins and labels follow their 3D points.
      const place = (el, p, hide) => {
        if (!el) return;
        v.copy(p).project(camera);
        const behind = v.z > 1;
        const x = (v.x * 0.5 + 0.5) * width;
        const y = (-v.y * 0.5 + 0.5) * height;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        el.style.opacity = behind || hide ? "0" : "1";
        el.style.pointerEvents = behind || hide ? "none" : "auto";
      };
      for (const z of ZONES) place(pinRefs.current[z.key], v.set(...z.pin).clone(), !!spec);
      for (const s of stage) {
        const el = labelRefs.current[s.spec.key];
        if (el) place(el, s.holder.position.clone().add(new THREE.Vector3(0, s.spec.display * 0.32 + 0.06, 0)), s.appear < 0.6);
      }

      dust.rotation.y += dt * 0.01;
      const dpos = dustGeo.attributes.position; for (let i = 0; i < DUST; i += 3) { dpos.array[i * 3 + 1] += dt * 0.03; if (dpos.array[i * 3 + 1] > 4.5) dpos.array[i * 3 + 1] = 0; } dpos.needsUpdate = true;
      key.intensity = 200 + (spec ? 40 : 0);
      if (composer) composer.render();
      else renderer.render(scene, camera);
      if (!ready && time > 0.2) { ready = true; onReady?.(); }
    });

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      sizes.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      scene.traverse((o) => {
        o.geometry?.dispose();
        const list = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        list.forEach((m) => { m.map?.dispose(); m.dispose?.(); });
      });
      composer?.passes.forEach((p) => p.dispose?.());
      composer?.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className="workshop-canvas" aria-hidden="true" />;
}
