"use client";

import React from "react";
import Image from "next/image";
import { Section, PageHead, Kicker, Card, WhatsApp } from "@/components/Shared";
import { Button } from "@/components/ui/Button";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { CapsLabel } from "@/components/ui/CapsLabel";
import { money } from "@/lib/money";
import { askFor } from "@/lib/business";
import { getCatalog } from "@/app/actions/shop";

const FILTERS = ["All", "EV", "ICE"];
const FILTER_LABELS = { All: "All kits", EV: "Electric", ICE: "Petrol & diesel" };
const FALLBACK_IMG = "/assets/placeholder.png";
const CARD_SIZES = "(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw";


const chipStyle = (on) => ({
  padding: "0.55rem 0.9rem 0.45rem",
  cursor: "pointer",
  border: `1px solid ${on ? "var(--gt-accent)" : "var(--gt-hairline)"}`,
  borderRadius: 999,
  background: on ? "var(--gt-accent)" : "transparent",
  color: on ? "#fff" : "var(--gt-ink)",
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  textTransform: "uppercase",
  fontSize: "0.72rem",
  letterSpacing: "-0.3px",
  transition: "background-color var(--dur-fast) var(--ease-mech)",
});

const metaStyle = {
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  textTransform: "uppercase",
  fontSize: "0.62rem",
  letterSpacing: "-0.2px",
  color: "var(--gt-grey-700)",
};

function fuelBadge(forFuel) {
  const f = String(forFuel || "Both");
  if (f === "EV") return { text: "Electric", bg: "var(--gt-accent)", fg: "#fff" };
  if (f === "ICE") return { text: "Petrol & diesel", bg: "var(--gt-accent-dark)", fg: "#fff" };
  return { text: "All fuel types", bg: "var(--gt-grey-250)", fg: "var(--gt-ink)" };
}

function IncludesList({ items, compact = false }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "0.45rem" }}>
      {items.map((inc, i) => (
        <li
          key={`${inc}-${i}`}
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "0.55rem",
            fontFamily: "var(--font-body)",
            fontSize: compact ? "0.8rem" : "0.83rem",
            lineHeight: 1.45,
            color: "var(--gt-grey-700)",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              flex: "none",
              width: "7px",
              height: "7px",
              marginTop: "0.42rem",
              background: "var(--gt-accent)",
            }}
          />
          <span>{inc}</span>
        </li>
      ))}
    </ul>
  );
}

function PriceRow({ price, duration, big = false }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.7rem" }}>
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: "-0.5px",
          fontSize: big ? "1.9rem" : "1.5rem",
          lineHeight: 1,
          color: "var(--gt-ink)",
        }}
      >
        {money(price)}
      </span>
      {duration && <span style={metaStyle}>· {duration}</span>}
    </div>
  );
}

function PackageCard({ pkg }) {
  const popular = !!pkg.popular;
  const badge = fuelBadge(pkg.forFuel);
  const img = typeof pkg.image === "string" && pkg.image.startsWith("/") ? pkg.image : FALLBACK_IMG;

  return (
    <article
      className="card"
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        background: "var(--gt-white)",
        border: `1px solid ${popular ? "var(--gt-accent)" : "var(--gt-hairline)"}`,
        boxShadow: popular ? "inset 0 0 0 1px var(--gt-accent)" : "none",
        overflow: "hidden",
      }}
    >
      {popular && (
        <span
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            zIndex: 2,
            background: "var(--gt-accent)",
            color: "#fff",
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            textTransform: "uppercase",
            fontSize: "0.66rem",
            letterSpacing: "-0.3px",
            padding: "0.4rem 0.6rem 0.32rem",
          }}
        >
          Popular
        </span>
      )}

      <div style={{ position: "relative", width: "100%", aspectRatio: "16/10", background: "var(--gt-grey-900)" }}>
        <Image src={img} alt={`${pkg.name} from GT2 Auto`} fill sizes={CARD_SIZES} style={{ objectFit: "cover" }} />
      </div>

      <div style={{ padding: "1.4rem", display: "flex", flexDirection: "column", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.6rem" }}>
          {pkg.tier && <CapsLabel tone={popular ? "green" : "ink"}>{pkg.tier}</CapsLabel>}
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 800,
              textTransform: "uppercase",
              fontSize: "0.62rem",
              letterSpacing: "-0.2px",
              background: badge.bg,
              color: badge.fg,
              padding: "0.3rem 0.5rem 0.24rem",
            }}
          >
            {badge.text}
          </span>
        </div>

        <DisplayHeading size="md" tone="ink" as="h3" style={{ fontSize: "1.15rem", marginBottom: "0.6rem" }}>
          {pkg.name}
        </DisplayHeading>

        <PriceRow price={pkg.price} duration={pkg.duration} />

        {pkg.summary && (
          <p style={{ fontFamily: "var(--font-body)", fontSize: "0.85rem", lineHeight: 1.5, color: "var(--gt-grey-700)", margin: "0 0 1rem" }}>
            {pkg.summary}
          </p>
        )}

        {Array.isArray(pkg.includes) && pkg.includes.length > 0 && (
          <>
            <div style={{ ...metaStyle, marginBottom: "0.6rem" }}>What is included</div>
            <IncludesList items={pkg.includes} />
          </>
        )}

        <div style={{ marginTop: "auto", paddingTop: "1.3rem" }}>
          <a href={askFor(pkg.name)} target="_blank" rel="noopener noreferrer" className="wa-button stretched" aria-label={`Ask about ${pkg.name} on WhatsApp`}>
            <WhatsApp size={17} /> Ask on WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}

export default function Packages() {
  const [catalog, setCatalog] = React.useState({ status: "loading", packages: [], error: "" });
  const [filter, setFilter] = React.useState("All");
  const [isPending, startTransition] = React.useTransition();

  // Server action on mount, dispatched inside a transition — no synchronous setState in the effect body.
  React.useEffect(() => {
    let live = true;
    startTransition(async () => {
      try {
        const res = await getCatalog();
        if (!live) return;
        setCatalog({ status: "ready", packages: Array.isArray(res?.packages) ? res.packages : [], error: "" });
      } catch {
        if (!live) return;
        setCatalog({ status: "ready", packages: [], error: "We could not load the kits just now. Please try again or contact us." });
      }
    });
    return () => {
      live = false;
    };
  }, [startTransition]);

  const shown = catalog.packages.filter((p) => {
    if (filter === "All") return true;
    const f = String(p.forFuel || "Both");
    return f === filter || f === "Both";
  });

  const loading = catalog.status === "loading" || isPending;

  return (
    <div>
      <PageHead
        kicker="Service kits"
        title="Parts for the whole job."
        sub="Common jobs grouped into one kit. Tap a kit to ask about it on WhatsApp and we confirm the parts and price."
      />

      <Section bg="var(--gt-white)">
        <div>
          <Kicker>Compare kits</Kicker>
          <DisplayHeading size="md" tone="ink" style={{ fontSize: "1.6rem", marginBottom: "0.9rem" }}>
            Choose your kit
          </DisplayHeading>
          <p style={{ fontFamily: "var(--font-body)", fontSize: "0.95rem", lineHeight: 1.55, color: "var(--gt-grey-700)", maxWidth: "62ch", margin: "0 0 1.6rem" }}>
            Kits contain parts only. Exact items depend on your vehicle.
          </p>

          <div
            role="group"
            aria-label="Filter kits by fuel type"
            style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.6rem" }}
          >
            {FILTERS.map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} style={chipStyle(filter === f)}>
                {FILTER_LABELS[f]}
              </button>
            ))}
          </div>

          {loading && (
            <p style={{ fontFamily: "var(--font-body)", fontSize: "0.9rem", color: "var(--gt-grey-700)", margin: 0 }} aria-live="polite">
              Loading service kits…
            </p>
          )}

          {!loading && catalog.error && (
            <Card style={{ borderLeft: "3px solid var(--gt-accent)" }}>
              <p style={{ fontFamily: "var(--font-body)", fontSize: "0.9rem", lineHeight: 1.5, color: "var(--gt-grey-700)", margin: 0 }} role="alert">
                {catalog.error}
              </p>
            </Card>
          )}

          {!loading && !catalog.error && catalog.packages.length === 0 && (
            <Card style={{ borderTop: "3px solid var(--gt-accent)" }}>
              <DisplayHeading size="md" tone="ink" as="h3" style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>
                Kits are being updated
              </DisplayHeading>
              <p style={{ fontFamily: "var(--font-body)", fontSize: "0.88rem", lineHeight: 1.5, color: "var(--gt-grey-700)", margin: "0 0 1.2rem", maxWidth: "52ch" }}>
                No kits are published right now. Tell us what your vehicle needs and we will price it.
              </p>
              <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap" }}>
                <Button variant="black" href="/quote">Request a part</Button>
                <Button variant="ghost" href="/contact">Talk to us</Button>
              </div>
            </Card>
          )}

          {!loading && !catalog.error && catalog.packages.length > 0 && shown.length === 0 && (
            <Card>
              <p style={{ fontFamily: "var(--font-body)", fontSize: "0.9rem", lineHeight: 1.5, color: "var(--gt-grey-700)", margin: "0 0 1rem" }}>
                No kits are listed for that fuel type at the moment.
              </p>
              <Button variant="ghost" type="button" onClick={() => setFilter("All")}>Show all kits</Button>
            </Card>
          )}

          {!loading && shown.length > 0 && (
            <ul className="grid-3" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {shown.map((p) => (
                <li key={p.id} style={{ display: "flex" }}>
                  <PackageCard pkg={p} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      <Section bg="var(--gt-black)" pad="3rem 1.6rem">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.2rem" }}>
          <DisplayHeading size="lg" tone="white" style={{ fontSize: "2rem", maxWidth: "22ch" }}>
            Need something not on the list?
          </DisplayHeading>
          <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
            <Button variant="green" href="/quote">Get a quote</Button>
            <Button variant="light" href="/services">Our services</Button>
          </div>
        </div>
      </Section>

    </div>
  );
}
