"use client";

import React, { useEffect, useRef, useState } from "react";
import { Field, fieldStyle } from "@/components/Shared";
import { BRANDS } from "@/lib/brands";
import { waLink } from "@/lib/business";

const STEPS = ["Make", "Vehicle", "Part"];
const SUGGESTIONS = [
  "Oil filter", "Air filter", "Brake pads", "Brake discs", "Spark plugs",
  "Battery", "Shock absorbers", "Radiator", "Water pump", "Headlamp",
];

/** Three-step part request that opens a WhatsApp chat with the details filled in. */
export function PartFinder() {
  const [step, setStep] = useState(0);
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [part, setPart] = useState("");
  const form = useRef(null);
  const moved = useRef(false);

  // Move focus to the new step, but never on first load.
  useEffect(() => {
    if (moved.current) form.current.querySelector(".finder-panel:not([hidden])").focus({ preventScroll: true });
  }, [step]);

  function go(next) {
    moved.current = true;
    setStep(next);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!make) return;
    if (step < STEPS.length - 1) return go(step + 1);
    const vehicle = [make, model, year].filter(Boolean).join(" ");
    window.open(waLink(`Hi GT2 Auto, I'm looking for: ${part}. My vehicle is: ${vehicle}`), "_blank", "noopener,noreferrer");
  }

  const panel = (index) => ({
    className: "finder-panel",
    hidden: step !== index,
    tabIndex: -1,
    role: "group",
    "aria-label": `Step ${index + 1}: ${STEPS[index]}`,
  });

  return (
    <form ref={form} onSubmit={onSubmit} className="finder">
      <ol className="finder-steps">
        {STEPS.map((label, i) => (
          <li key={label} className={i === step ? "current" : i < step ? "done" : ""}>
            <button type="button" onClick={() => go(i)} disabled={i > 0 && !make} aria-current={i === step ? "step" : undefined}>
              <b>{i < step ? "✓" : i + 1}</b> {label}
            </button>
          </li>
        ))}
      </ol>

      <div {...panel(0)}>
        <p className="finder-q">Which car is it?</p>
        <div className="brand-grid">
          {BRANDS.map((b) => (
            <button key={b.slug} type="button" className="brand-tile" title={b.name} aria-pressed={make === b.name} onClick={() => { setMake(b.name); go(1); }}>
              <img src={`/assets/brands/${b.slug}.png`} alt={b.name} loading="lazy" />
            </button>
          ))}
          <button type="button" className="brand-tile finder-other" aria-pressed={make === "Other"} onClick={() => { setMake("Other"); go(1); }}>
            Other
          </button>
        </div>
      </div>

      <div {...panel(1)}>
        <p className="finder-q">Tell us the model and year</p>
        <div className="finder-row">
          <Field label="Model"><input name="model" value={model} onChange={(e) => setModel(e.target.value)} style={fieldStyle} placeholder="e.g. Corolla" /></Field>
          <Field label="Year"><input name="year" value={year} onChange={(e) => setYear(e.target.value)} style={fieldStyle} placeholder="2021" inputMode="numeric" maxLength={4} /></Field>
        </div>
      </div>

      <div {...panel(2)}>
        <p className="finder-q">What do you need?</p>
        <div className="finder-chips">
          {SUGGESTIONS.map((s) => (
            <button key={s} type="button" aria-pressed={part === s} onClick={() => setPart(s)}>{s}</button>
          ))}
        </div>
        <Field label="Part needed"><input name="part" value={part} onChange={(e) => setPart(e.target.value)} style={fieldStyle} placeholder="Pick one above or type it" required={step === 2} /></Field>
      </div>

      <div className="finder-foot">
        <p aria-live="polite">
          {make ? <><span>Your request</span>{[make, model, year, part].filter(Boolean).join(" · ")}</> : "Choose a badge to start."}
        </p>
        {step > 0 && <button type="button" className="btn btn-black" onClick={() => go(step - 1)}>Back</button>}
        <button type="submit" className="btn btn-green" disabled={!make}>{step === 2 ? "Send on WhatsApp" : "Next"} →</button>
      </div>
    </form>
  );
}
