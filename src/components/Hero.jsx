"use client";

import React from "react";
import Link from "next/link";
import { askFor } from "@/lib/business";
import { Button } from "@/components/ui/Button";
import { CapsLabel } from "@/components/ui/CapsLabel";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { useScene } from "@/components/scene/HomeScene";
import { PARTS } from "@/components/scene/data";

export function Hero() {
  const { active, auto, explode, advance, pick, pull } = useScene();
  const part = PARTS[active];

  return (
    <section className="hero">
      <div className="wrap hero-stage">
        <div className="hero-copy">
          <CapsLabel tone="white" dot>GT2 Auto spare parts hub</CapsLabel>
          <DisplayHeading as="h1" size="hero" tone="white" style={{ margin: "1.1rem 0" }}>
            Spare parts
            <br />
            for your
            <br />
            <span className="sr-only">{part.word}</span>
            <span key={part.word} className="hero-word" aria-hidden="true">
              {[...`${part.word}.`].map((letter, i) => (
                <span key={i} style={{ animationDelay: `${i * 35}ms` }}>{letter === " " ? " " : letter}</span>
              ))}
            </span>
          </DisplayHeading>
          <p className="hero-lead">Tell us your vehicle and the part. We check the fit and come back with a price.</p>
          <div className="hero-buttons">
            <Button variant="green" href="#find">Find your part</Button>
            <Button variant="black" href="/parts">Shop parts</Button>
          </div>
        </div>

        <div className="hero-3d">
          {/* The 3D scene behind the page draws the model into this space. */}
          <div className="hero-slot" role="img" aria-label="3D model of a car with its bonnet closed, which opens to show the engine bay" />
          <p className="hero-hint" aria-hidden="true">Drag to turn · Click a part</p>
          <div className="hero-panel">
            <div key={part.key} className="hero-panel-text">
              <strong>{part.name}</strong>
              <span>{part.text}</span>
            </div>
            <div className="hero-panel-links">
              <a href={askFor(part.name)} target="_blank" rel="noopener noreferrer" className="btn btn-green">Get a price</a>
              <Link href={part.more}>See parts →</Link>
            </div>
            <label className="hero-explode">
              Open bonnet
              <input type="range" min="0" max="1" step="0.01" value={explode} onChange={(e) => pull(Number(e.target.value))} />
            </label>
          </div>
        </div>
      </div>

      <div className="wrap hero-rail" role="group" aria-label="Choose a part">
        {PARTS.map((p, i) => (
          <button key={p.key} type="button" aria-pressed={i === active} onClick={() => pick(i)}>
            <i>
              {i === active && (
                <b className={auto ? "timed" : ""} onAnimationEnd={advance} />
              )}
            </i>
            {p.tab}
          </button>
        ))}
      </div>
    </section>
  );
}
