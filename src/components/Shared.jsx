import React from "react";
import Link from "next/link";
import { DisplayHeading } from "./ui/DisplayHeading";
import { CapsLabel } from "./ui/CapsLabel";
import { BRANDS } from "@/lib/brands";

export function Section({ bg = "var(--gt-white)", pad = "4rem 1.4rem", children, style = {} }) {
  return (
    <section style={{ background: bg, padding: pad, ...style }}>
      <div className="section-inner">{children}</div>
    </section>
  );
}

export function PageHead({ kicker, title, sub }) {
  return (
    <section className="page-hero">
      <div className="wrap page-head" style={{ padding: "3.2rem 1.4rem 2.8rem" }}>
        {kicker && <div style={{ marginBottom: "0.9rem" }}><CapsLabel tone="white" dot>{kicker}</CapsLabel></div>}
        <DisplayHeading as="h1" size="xxl" tone="white" style={{ maxWidth: "18ch" }}>{title}</DisplayHeading>
        {sub && <p style={{ color: "var(--gt-grey-300)", fontSize: "1.05rem", lineHeight: 1.55, maxWidth: "60ch", margin: "1rem 0 0" }}>{sub}</p>}
      </div>
      <div className="checker checker-run" aria-hidden="true" />
    </section>
  );
}

export function Kicker({ children, tone = "accent" }) {
  return <div style={{ marginBottom: "0.8rem" }}><CapsLabel tone={tone} dot>{children}</CapsLabel></div>;
}

export function Card({ children, style = {}, dark = false }) {
  return (
    <div className="card" style={{
      background: dark ? "var(--gt-grey-900)" : "var(--gt-white)",
      border: `1px solid ${dark ? "var(--gt-hairline-light)" : "var(--gt-hairline)"}`,
      padding: "1.5rem", ...style,
    }}>{children}</div>
  );
}

/** A titled block of copy, used across the information pages. */
export function InfoCards({ items, columns = "grid-3" }) {
  return (
    <div className={columns}>
      {items.map(([title, text]) => (
        <Card key={title} style={{ borderTop: "3px solid var(--gt-accent)" }}>
          <h3 style={{ margin: "0 0 0.4rem", fontFamily: "var(--font-display)", letterSpacing: "-0.02em", fontSize: "1.15rem" }}>{title}</h3>
          <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.55, color: "var(--gt-grey-700)" }}>{text}</p>
        </Card>
      ))}
    </div>
  );
}

export function BrandGrid() {
  return (
    <div className="brand-grid">
      {BRANDS.map((b) => (
        <Link key={b.slug} href={`/quote?make=${encodeURIComponent(b.name)}`} className="brand-tile" title={`Request ${b.name} parts`}>
          <img src={`/assets/brands/${b.slug}.png`} alt={b.name} loading="lazy" />
        </Link>
      ))}
    </div>
  );
}

export function CtaBand({ title, children }) {
  return (
    <Section bg="var(--gt-accent)" pad="2.8rem 1.4rem">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.2rem" }}>
        <DisplayHeading size="lg" tone="white" style={{ maxWidth: "24ch" }}>{title}</DisplayHeading>
        <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap" }}>{children}</div>
      </div>
    </Section>
  );
}

export function WhatsApp({ size = 18, color = "currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M9 8.5c0 4 2.5 6.5 6.5 6.5.6 0 1-.6 1-1.1 0-.3-.2-.6-.5-.7l-1.4-.6c-.3-.1-.6 0-.8.2l-.4.5c-1-.5-1.8-1.3-2.3-2.3l.5-.4c.2-.2.3-.5.2-.8l-.6-1.4c-.1-.3-.4-.5-.7-.5-.6 0-1.2.4-1.2 1Z" fill={color}/>
    </svg>
  );
}

export const fieldStyle = {
  width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid var(--gt-hairline)", borderRadius: 12,
  padding: "0.75rem 0.8rem", fontFamily: "var(--font-body)", fontSize: "0.95rem", color: "var(--gt-ink)",
};

export function Field({ label, children }) {
  return (
    <label style={{ display: "block" }}>
      <span style={{ display: "block", fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", fontSize: "0.82rem", letterSpacing: "0.8px", color: "var(--gt-grey-700)", marginBottom: "0.3rem" }}>{label}</span>
      {children}
    </label>
  );
}
