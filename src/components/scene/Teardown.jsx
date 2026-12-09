import React from "react";
import { Kicker, WhatsApp } from "@/components/Shared";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { askFor } from "@/lib/business";
import { PARTS } from "./data";

/** One screen per part. The 3D scene flies to whichever chapter is in view. */
export function Teardown() {
  return (
    <section className="teardown" aria-label="The parts, one by one">
      <div className="section-inner">
        <div className="teardown-head">
          <Kicker>Scroll to open the bonnet</Kicker>
          <DisplayHeading size="xxl" tone="white">Every part, up close.</DisplayHeading>
        </div>
        {PARTS.map((part, i) => (
          <article key={part.key} className="chapter" data-chapter={part.key}>
            <div className="chapter-card">
              <span className="chapter-number">{String(i + 1).padStart(2, "0")} <i>/ {String(PARTS.length).padStart(2, "0")}</i></span>
              <h3>{part.name}</h3>
              <p>{part.story}</p>
              <a href={askFor(part.name)} target="_blank" rel="noopener noreferrer" className="btn btn-green">
                <WhatsApp size={17} /> Ask on WhatsApp
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
