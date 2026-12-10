"use client";

import React, { useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { ZONES, ZONE_BY_KEY } from "./items";
import { askFor } from "@/lib/business";
import { PartsPopup } from "./PartsPopup";

const Scene = dynamic(() => import("./WorkshopScene"), { ssr: false });

export function Workshop() {
  const [zone, setZone] = useState(null);
  const [item, setItem] = useState(null);
  const [ready, setReady] = useState(false);
  const pinRefs = useRef({});
  const labelRefs = useRef({});

  const open = useCallback((key) => { setItem(null); setZone((z) => (z === key ? null : key)); }, []);
  const pickItem = useCallback((k) => setItem(k), []);
  const spec = zone ? ZONE_BY_KEY[zone] : null;
  const picked = spec && item ? spec.items.find((i) => i.key === item) : null;

  return (
    <section className={`workshop${zone ? " is-open" : ""}${ready ? " is-ready" : ""}`} aria-label="Interactive workshop">
      <Scene zone={zone} item={item} onZone={open} onItem={pickItem} onReady={() => setReady(true)} pinRefs={pinRefs} labelRefs={labelRefs} />
      <div className="workshop-vignette" aria-hidden="true" />

      <div className="workshop-title">
        <span className="ws-kicker">GT2 Auto · Spare parts workshop</span>
        <h1>{spec ? spec.title : "Click the car. See the parts."}</h1>
        <p>{spec ? spec.text : "Tap any part of the car — the bonnet, wheels, lamps, doors, roof — and we pull out the spare parts that belong there."}</p>
      </div>

      {ZONES.map((z) => (
        <button
          key={z.key}
          type="button"
          className="ws-pin"
          ref={(el) => { pinRefs.current[z.key] = el; }}
          onClick={() => open(z.key)}
          aria-label={`Show ${z.label} parts`}
        >
          <i /> <span>{z.label}</span>
        </button>
      ))}

      {ZONES.flatMap((z) => z.items).map((it) => (
        <button
          key={it.key}
          type="button"
          className={`ws-label${item === it.key ? " on" : ""}`}
          ref={(el) => { labelRefs.current[it.key] = el; }}
          onClick={() => setItem(item === it.key ? null : it.key)}
        >
          {it.name}
        </button>
      ))}

      <nav className="ws-chips" aria-label="Car sections">
        {ZONES.map((z) => (
          <button key={z.key} type="button" className={zone === z.key ? "on" : ""} onClick={() => open(z.key)}>
            {z.label}
          </button>
        ))}
      </nav>

      {spec?.popup && <PartsPopup key={spec.key} spec={spec} onClose={() => open(spec.key)} />}

      {spec && !spec.popup && (
        <aside className="ws-panel">
          <button type="button" className="ws-close" onClick={() => open(zone)}>← Back to the workshop</button>
          <h2>{picked ? picked.name : spec.title}</h2>
          {picked ? (
            <>
              <p className="ws-cat">{picked.category}</p>
              <p>{picked.text}</p>
              <a className="ws-cta" href={askFor(picked.name)} target="_blank" rel="noopener noreferrer">Ask about this on WhatsApp</a>
            </>
          ) : (
            <p>{spec.text}</p>
          )}
          <ul>
            {spec.items.map((i) => (
              <li key={i.key}>
                <button type="button" className={item === i.key ? "on" : ""} onClick={() => setItem(item === i.key ? null : i.key)}>
                  <b>{i.name}</b>
                  <small>{i.category}</small>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      )}

      {!zone && <div className="ws-hint" aria-hidden="true">Drag to look around · click to open</div>}
    </section>
  );
}
