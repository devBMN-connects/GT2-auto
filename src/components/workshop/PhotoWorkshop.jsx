"use client";

import React, { useState } from "react";
import { ZONES, ZONE_BY_KEY } from "./items";
import { PartsPopup } from "./PartsPopup";

const PHOTO = "/garage/garage-new.png";
const W = 1344; // the photo's own size: every point below is in its pixels
const H = 756;

// Where each zone's dot sits, and the shapes that can be clicked. Later zones sit on top.
const SPOTS = [
  { key: "body", pin: [935, 420], shapes: ["745,445 800,372 850,345 985,318 1045,350 1000,390 995,485 860,550 848,470 800,452 755,480"] },
  { key: "bay", pin: [560, 385], shapes: ["352,150 445,87 700,115 762,210 833,343 800,372 745,440 560,458 310,415 470,325 430,260"] },
  { key: "front", pin: [450, 545], shapes: ["290,428 345,440 560,462 745,442 778,470 740,520 735,635 600,665 380,630 285,575"] },
  { key: "cabin", pin: [878, 292], shapes: ["800,262 830,250 935,255 985,318 885,335 850,345 833,343"] },
  { key: "roof", pin: [868, 238], shapes: ["775,232 872,232 940,255 830,250 795,250"] },
  { key: "rear", pin: [1030, 355], shapes: ["985,318 1045,345 1062,395 1062,450 1048,405 1025,375 1000,390 1045,350"] },
  { key: "wheels", pin: [805, 555], shapes: ["800,455 845,478 856,555 842,625 805,658 765,630 748,555 765,480", "1033,378 1055,400 1060,445 1050,500 1030,510 1012,470 1012,420"] },
];
const SPOT = Object.fromEntries(SPOTS.map((s) => [s.key, s]));
const pct = ([x, y]) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

export function PhotoWorkshop() {
  const [zone, setZone] = useState(null);
  const [hover, setHover] = useState(null);

  const open = (key) => setZone((z) => (z === key ? null : key));
  const spec = zone ? ZONE_BY_KEY[zone] : null;
  // Opening a zone pushes the camera in towards it.
  const camera = SPOT[zone] ? { transformOrigin: `${pct(SPOT[zone].pin).left} ${pct(SPOT[zone].pin).top}`, transform: "scale(1.45)" } : { transformOrigin: "50% 60%" };

  return (
    <section className={`workshop photo${zone ? " is-open" : ""}`} aria-label="Interactive workshop">
      <div className="pw-frame">
        <div className="pw-stage" style={camera}>
          <img className="pw-photo" src={PHOTO} alt="A BMW M4 with its bonnet open in the GT2 Auto studio" fetchPriority="high" />
          <div className="pw-sign" style={pct([1040, 142])} aria-hidden="true">GT2 AUTO<small>SPARE PARTS HUB</small></div>
          <svg className="pw-hits" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {SPOTS.map((s) => (
              <g
                key={s.key}
                className={hover === s.key && !zone ? "on" : ""}
                onClick={() => open(s.key)}
                onPointerEnter={() => setHover(s.key)}
                onPointerLeave={() => setHover(null)}
              >
                {s.shapes.map((points) => <polygon key={points} points={points} />)}
              </g>
            ))}
          </svg>
          {!zone && SPOTS.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`ws-pin${hover === s.key ? " on" : ""}`}
              style={pct(s.pin)}
              onClick={() => open(s.key)}
              onPointerEnter={() => setHover(s.key)}
              onPointerLeave={() => setHover(null)}
              aria-label={`Show ${ZONE_BY_KEY[s.key].label} parts`}
            >
              <i /> <span>{ZONE_BY_KEY[s.key].label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="workshop-vignette" aria-hidden="true" />

      <div className="workshop-title">
        <span className="ws-kicker">GT2 Auto · Spare parts workshop</span>
        <h1>{spec ? spec.title : "Click the car. See the parts."}</h1>
        <p>{spec ? spec.text : "Tap the bonnet, wheels, lamps, doors or roof to see the spare parts that belong there."}</p>
      </div>

      <nav className="ws-chips" aria-label="Car sections">
        {ZONES.map((z) => (
          <button key={z.key} type="button" className={zone === z.key ? "on" : ""} onClick={() => open(z.key)}>
            {z.label}
          </button>
        ))}
      </nav>

      {spec && <PartsPopup key={spec.key} spec={spec} onClose={() => open(spec.key)} />}
    </section>
  );
}
