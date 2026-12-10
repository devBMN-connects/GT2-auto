import React from "react";
import { PhotoWorkshop } from "@/components/workshop/PhotoWorkshop";
import { PartFinder } from "@/components/PartFinder";
import { PartShowcase } from "@/components/PartShowcase";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { Button } from "@/components/ui/Button";
import { Section, Kicker, CtaBand } from "@/components/Shared";
import { askFor } from "@/lib/business";

const CATEGORIES = [
  ["Engine Parts", "قطع غيار المحرك"],
  ["Transmission & Gearbox", "ناقل الحركة والقير"],
  ["Suspension & Steering", "نظام التعليق والتوجيه"],
  ["Brake System", "نظام الفرامل"],
  ["Electrical & Electronic Parts", "الكهرباء والإلكترونيات"],
  ["Cooling System", "نظام التبريد"],
  ["Air Conditioning", "نظام التكييف"],
  ["Body & Exterior Parts", "قطع الهيكل الخارجي"],
  ["Lighting System", "نظام الإضاءة"],
  ["Filters & Fluids", "الفلاتر والزيوت والسوائل"],
  ["Interior Accessories", "قطع الداخلية والإكسسوارات"],
  ["Fuel & Exhaust System", "نظام الوقود والعادم"],
  ["Performance & Tuning", "الأداء والتعديل"],
  ["Engine Oils & Fuel Treatments", "زيوت المحركات ومعالجات الوقود"],
  ["Engine Treatments", "معالجات المحرك"],
  ["Car Accessories", "إكسسوارات السيارات"],
];

export default function Home() {
  return (
    <div className="home">
      <PhotoWorkshop />

      <div className="marquee">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1}>
              {CATEGORIES.map(([name]) => <li key={name}>{name}</li>)}
            </ul>
          ))}
        </div>
      </div>

      <section id="find" className="finder-section">
        <div className="section-inner">
          <Kicker>Find your part</Kicker>
          <DisplayHeading size="lg" style={{ marginBottom: "1.6rem" }}>Three steps to a price</DisplayHeading>
          <PartFinder />
        </div>
      </section>

      <PartShowcase />

      <Section bg="rgba(8,11,16,0.36)">
        <Kicker>Part categories</Kicker>
        <DisplayHeading size="lg" style={{ marginBottom: "1.6rem" }}>What are you replacing?</DisplayHeading>
        <div className="grid-4">
          {CATEGORIES.map(([title, text]) => (
            <a key={title} href={askFor(`${title} parts`)} target="_blank" rel="noopener noreferrer" className="card category">
              <h3>{title}</h3>
              <p dir="rtl">{text}</p>
              <span className="category-go">Ask on WhatsApp <span aria-hidden="true">→</span></span>
            </a>
          ))}
        </div>
      </Section>

      <Section bg="rgba(5,7,10,0.25)" style={{ color: "#fff" }}>
        <Kicker tone="white">How it works</Kicker>
        <div className="grid-3" style={{ gap: "2rem", marginTop: "1.2rem" }}>
          {[
            ["01", "Send the details", "Make, model, year and the part. Add your VIN for an exact match."],
            ["02", "Get your quote", "We check fitment and availability, then confirm the price with you."],
            ["03", "Confirm the order", "Approve the quote and agree how you will receive the part."],
          ].map(([n, t, d]) => (
            <div key={n} className="step">
              <DisplayHeading as="div" size="xxl" tone="var(--gt-accent-hi)">{n}</DisplayHeading>
              <DisplayHeading as="h3" size="1.5rem" tone="white" style={{ margin: "0.5rem 0" }}>{t}</DisplayHeading>
              <p style={{ margin: 0, color: "var(--gt-grey-300)", lineHeight: 1.55 }}>{d}</p>
            </div>
          ))}
        </div>
      </Section>

      <CtaBand title="Can't find it? Ask us.">
        <Button variant="black" href="/quote">Request a part</Button>
        <Button variant="light" href="/contact">Contact us</Button>
      </CtaBand>
    </div>
  );
}
