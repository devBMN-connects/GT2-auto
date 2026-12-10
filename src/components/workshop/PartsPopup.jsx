"use client";

import React, { useEffect, useRef, useState } from "react";
import { askFor } from "@/lib/business";

const OPEN_DELAY = 1500; // lets the bonnet lift and be seen before the popup covers it

/** The parts of one car zone as photo cards, in a modal window. */
export function PartsPopup({ spec, onClose }) {
  const dialog = useRef(null);
  const [zoomed, setZoomed] = useState(null);
  const [missing, setMissing] = useState({});

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => {
      if (!dialog.current.open) dialog.current.showModal();
    }, reduced ? 0 : OPEN_DELAY);
    return () => clearTimeout(timer);
  }, []);

  const close = () => dialog.current.close();
  const ask = (name) => (
    <a className="ws-cta" href={askFor(name)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
  );

  return (
    <dialog
      ref={dialog}
      className="ws-pop"
      aria-labelledby="ws-pop-title"
      onClose={onClose}
      onCancel={(e) => { if (zoomed) { e.preventDefault(); setZoomed(null); } }}
      onClick={(e) => { if (e.target === dialog.current) close(); }}
    >
      <header className="ws-pop-head">
        <div>
          <span className="ws-kicker">{zoomed ? spec.title : `${spec.items.length} parts`}</span>
          <h2 id="ws-pop-title">{zoomed ? zoomed.name : spec.title}</h2>
        </div>
        <button type="button" className="ws-pop-x" onClick={close} aria-label="Close">×</button>
      </header>

      {zoomed ? (
        <div className="ws-zoom">
          <img src={zoomed.photo} alt={zoomed.name} />
          <p>{zoomed.text}</p>
          {ask(zoomed.name)}
          <button type="button" className="ws-close" onClick={() => setZoomed(null)}>← All parts</button>
        </div>
      ) : (
        <ul className="ws-pop-grid">
          {spec.items.map((it) => (
            <li key={it.key} className="ws-card">
              {missing[it.key] ? (
                <div className="ws-shot is-empty">Photo coming soon</div>
              ) : (
                <button type="button" className="ws-shot" onClick={() => setZoomed(it)} aria-label={`Enlarge ${it.name}`}>
                  <img src={it.photo} alt={it.name} onError={() => setMissing((m) => ({ ...m, [it.key]: true }))} />
                </button>
              )}
              <div className="ws-card-body">
                <b>{it.name}</b>
                <small>{it.text}</small>
                {ask(it.name)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}
