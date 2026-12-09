"use client";

import React from "react";
import Image from "next/image";
import { Section, PageHead, Field, fieldStyle, WhatsApp } from "@/components/Shared";
import { Button } from "@/components/ui/Button";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { CapsLabel } from "@/components/ui/CapsLabel";
import { getCatalog } from "@/app/actions/shop";
import { money } from "@/lib/money";
import { askFor } from "@/lib/business";

/* ------------------------------------------------------------------ tokens */

const PART_CATEGORIES = [
  ["Engine Parts", "قطع غيار المحرك", "/assets/categories/engine-parts.jpg"],
  ["Transmission & Gearbox", "ناقل الحركة والقير", "/assets/categories/transmission.jpg"],
  ["Suspension & Steering", "نظام التعليق والتوجيه", "/assets/categories/suspension.jpg"],
  ["Brake System", "نظام الفرامل", "/assets/showcase/brakes.jpg"],
  ["Electrical & Electronic Parts", "الكهرباء والإلكترونيات", "/assets/parts/alternator.jpg"],
  ["Cooling System", "نظام التبريد", "/assets/parts/radiator.jpg"],
  ["Air Conditioning", "نظام التكييف", "/assets/parts/cabin-filter.jpg"],
  ["Body & Exterior Parts", "قطع الهيكل الخارجي", "/assets/categories/body-exterior.jpg"],
  ["Lighting System", "نظام الإضاءة", "/assets/showcase/lighting.jpg"],
  ["Filters & Fluids", "الفلاتر والزيوت والسوائل", "/assets/parts/oil-filter.jpg"],
  ["Interior Accessories", "قطع الداخلية والإكسسوارات", "/assets/categories/interior.jpg"],
  ["Fuel & Exhaust System", "نظام الوقود والعادم", "/assets/categories/fuel-exhaust.jpg"],
  ["Performance & Tuning", "الأداء والتعديل", "/assets/categories/performance.jpg"],
  ["Engine Oils & Fuel Treatments", "زيوت المحركات ومعالجات الوقود", "/assets/categories/engine-oils.jpg"],
  ["Engine Treatments", "معالجات المحرك", "/assets/categories/engine-treatments.jpg"],
  ["Car Accessories", "إكسسوارات السيارات", "/assets/categories/accessories.jpg"],
];

const FALLBACK_IMG = "/assets/placeholder.png";


const caps = {
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  textTransform: "uppercase",
  fontSize: "0.72rem",
  letterSpacing: "-0.3px",
};

const body = {
  fontFamily: "var(--font-body)",
  fontSize: "0.85rem",
  lineHeight: 1.45,
  color: "var(--gt-grey-700)",
  margin: 0,
};

/* Tab/chip styling lifted verbatim from the gallery page. */
const chipStyle = (active) => ({
  padding: "0.55rem 0.9rem 0.45rem",
  cursor: "pointer",
  borderRadius: 999,
  border: `1px solid ${active ? "var(--gt-accent)" : "var(--gt-hairline)"}`,
  background: active ? "var(--gt-accent)" : "transparent",
  color: active ? "#fff" : "var(--gt-ink)",
  fontFamily: "var(--font-display)",
  fontWeight: 800,
  textTransform: "uppercase",
  fontSize: "0.72rem",
  letterSpacing: "-0.3px",
});

const badgeBase = {
  ...caps,
  fontSize: "0.62rem",
  padding: "0.35rem 0.55rem 0.28rem",
  display: "inline-flex",
  alignItems: "center",
  gap: "0.35rem",
  lineHeight: 1,
};

/* Three distinct stock states. `null` = the catalogue carries no stock figure,
   which we treat as listed-and-orderable rather than sold out. */
function stockState(part) {
  const raw = part?.stock == null || part.stock === "" ? NaN : Number(part.stock);
  const n = Number.isFinite(raw) ? raw : null;
  /* Anything at or below zero is treated as out of stock rather than "Only -1 left". */
  if (n !== null && n <= 0) {
    return { key: "out", label: "Out of stock", bg: "var(--gt-grey-250)", fg: "var(--gt-grey-700)", orderable: false };
  }
  if (n !== null && n <= 3) {
    return { key: "low", label: `Only ${n} left`, bg: "var(--gt-accent)", fg: "#fff", orderable: true };
  }
  if (n === null) {
    return { key: "ask", label: "Ask availability", bg: "var(--gt-grey-250)", fg: "var(--gt-ink)", orderable: true };
  }
  return { key: "in", label: "In stock", bg: "#123d26", fg: "#7dffb4", orderable: true };
}

const fitmentLine = (part) => {
  const fits = Array.isArray(part?.fitment) ? part.fitment.filter(Boolean) : [];
  if (fits.length === 0) return "Send us your vehicle details to confirm fitment";
  if (fits.length <= 3) return `Fits ${fits.join(" · ")}`;
  return `Fits ${fits.slice(0, 3).join(" · ")} +${fits.length - 3} more`;
};

/* ------------------------------------------------------------- product card */

function PartCard({ part }) {
  const state = stockState(part);

  return (
    <article
      className="card"
      style={{
        background: "var(--gt-white)",
        border: "1px solid var(--gt-hairline)",
        borderTop: part.featured ? "3px solid var(--gt-accent)" : "1px solid var(--gt-hairline)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ position: "relative", aspectRatio: "4/3", background: "var(--gt-grey-900)" }}>
        <Image
          src={part.image || FALLBACK_IMG}
          alt={`${part.name}${part.brand ? ` — ${part.brand}` : ""}`}
          fill
          sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
          style={{ objectFit: "cover" }}
        />
        <span style={{ ...badgeBase, position: "absolute", top: "0.6rem", left: "0.6rem", background: state.bg, color: state.fg }}>
          {state.label}
        </span>
      </div>

      <div style={{ padding: "1.1rem 1.1rem 1.2rem", display: "flex", flexDirection: "column", flex: 1 }}>
        {part.category && (
          <div style={{ marginBottom: "0.5rem" }}>
            <CapsLabel tone="accent">{part.category}</CapsLabel>
          </div>
        )}

        <h3
          style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontWeight: 800,
            textTransform: "uppercase",
            fontSize: "0.95rem",
            letterSpacing: "-0.4px",
            color: "var(--gt-ink)",
          }}
        >
          {part.name}
        </h3>

        <div style={{ ...caps, fontSize: "0.62rem", color: "var(--gt-grey-700)", marginTop: "0.35rem" }}>
          {[part.brand, part.sku].filter(Boolean).join(" · ")}
        </div>

        <p style={{ ...body, fontSize: "0.78rem", marginTop: "0.5rem", color: "var(--gt-grey-850)" }}>{fitmentLine(part)}</p>

        {part.blurb && <p style={{ ...body, marginTop: "0.5rem" }}>{part.blurb}</p>}

        <div style={{ marginTop: "auto", paddingTop: "1rem" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "0.6rem" }}>
            <span style={{ ...caps, fontSize: "1rem", color: "var(--gt-ink)" }}>{money(part.price)}</span>
            {part.unit && <span style={{ ...caps, fontSize: "0.62rem", color: "var(--gt-grey-700)" }}>per {part.unit}</span>}
          </div>

          <a
            href={askFor(`${part.name} (${part.sku})`)}
            target="_blank"
            rel="noopener noreferrer"
            className="wa-button stretched"
            aria-label={`Ask about ${part.name} on WhatsApp`}
          >
            <WhatsApp size={17} /> Ask on WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}

/* --------------------------------------------------------------------- page */

export default function Parts() {
  const [parts, setParts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState("");

  const [cat, setCat] = React.useState("All");
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    let alive = true;
    // State is only ever set in the async continuation, never synchronously here.
    async function load() {
      try {
        const data = await getCatalog();
        if (!alive) return;
        const list = Array.isArray(data?.parts) ? data.parts : [];
        setParts(list);
        // Home page category cards link here as /parts?category=Brakes.
        const wanted = new URLSearchParams(window.location.search).get("category");
        if (wanted && (PART_CATEGORIES.some(([n]) => n === wanted) || list.some((p) => p.category === wanted))) setCat(wanted);
      } catch {
        if (alive) setLoadError("We could not load the catalogue just now. Please refresh the page, or send us the part you need and we will price it up.");
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, []);

  // The 16 fixed categories are shown as tiles; chips cover "All" plus any other category used by a part.
  const categories = React.useMemo(() => {
    const extra = [];
    for (const p of parts) {
      if (p?.category && !PART_CATEGORIES.some(([n]) => n === p.category) && !extra.includes(p.category)) extra.push(p.category);
    }
    return [["All", ""], ...extra.sort((a, b) => a.localeCompare(b)).map((n) => [n, ""])];
  }, [parts]);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return parts
      .filter((p) => cat === "All" || p.category === cat)
      .filter((p) => {
        if (!q) return true;
        const hay = [p.name, p.sku, p.brand, ...(Array.isArray(p.tags) ? p.tags : [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }, [parts, cat, query]);

  function clearFilters() {
    setCat("All");
    setQuery("");
  }

  const emptyCatalogue = !loading && !loadError && parts.length === 0;

  return (
    <div>
      <PageHead
        kicker="Shop parts"
        title="Shop spare parts."
        sub="Tap a part to ask about it on WhatsApp. We confirm fitment, price and availability with you."
      />

      {/* ---------------------------------------------------------- catalogue */}
      <Section bg="var(--gt-white)">
        <div className="cat-tiles" aria-label="Part categories">
          {PART_CATEGORIES.map(([name, ar, image]) => (
            <a key={name} href={askFor(`${name} parts`)} target="_blank" rel="noopener noreferrer" className="cat-tile">
              <Image src={image} alt="" fill sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw" />
              <span className="cat-tile-label">
                <strong>{name}</strong>
                <span dir="rtl">{ar}</span>
                <em>Ask on WhatsApp →</em>
              </span>
            </a>
          ))}
        </div>

        <div className="grid-14-1" style={{ marginBottom: "1.6rem" }}>
          <div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {categories.map(([c, ar]) => (
                <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} style={chipStyle(cat === c)}>
                  {c}
                  {ar && <span dir="rtl" style={{ opacity: 0.7, marginInlineStart: "0.5em" }}>{ar}</span>}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Field label="Search parts">
              <input
                type="search"
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, SKU, brand or tag"
                style={fieldStyle}
              />
            </Field>
          </div>
        </div>

        {loading && (
          <div>
            <p role="status" style={{ ...caps, fontSize: "0.62rem", color: "var(--gt-grey-700)", margin: "0 0 1rem" }}>
              Loading the parts catalogue…
            </p>
            <div className="grid-3" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} style={{ border: "1px solid var(--gt-hairline)", overflow: "hidden" }}>
                  <div style={{ aspectRatio: "4/3", background: "var(--gt-grey-200)" }} />
                  <div style={{ padding: "1.1rem" }}>
                    <div style={{ height: 9, width: "35%", background: "var(--gt-grey-250)", marginBottom: "0.7rem" }} />
                    <div style={{ height: 15, width: "80%", background: "var(--gt-grey-250)", marginBottom: "0.7rem" }} />
                    <div style={{ height: 9, width: "60%", background: "var(--gt-grey-250)" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && loadError && (
          <div style={{ border: "1px solid var(--gt-hairline)", padding: "2rem 1.5rem", background: "var(--gt-grey-100)" }}>
            <DisplayHeading size="md" tone="ink" style={{ fontSize: "1.3rem", marginBottom: "0.6rem" }}>Catalogue unavailable</DisplayHeading>
            <p style={{ ...body, maxWidth: "56ch", marginBottom: "1.2rem" }}>{loadError}</p>
            <Button variant="black" href="/contact">Ask the parts desk</Button>
          </div>
        )}

        {emptyCatalogue && (
          <div style={{ border: "1px solid var(--gt-hairline)", padding: "2rem 1.5rem", background: "var(--gt-grey-100)" }}>
            <DisplayHeading size="md" tone="ink" style={{ fontSize: "1.3rem", marginBottom: "0.6rem" }}>The parts list is being updated</DisplayHeading>
            <p style={{ ...body, maxWidth: "56ch", marginBottom: "1.2rem" }}>
              Nothing is published here at the moment. Tell us the part and your vehicle details and we will source it and come back with a price.
            </p>
            <Button variant="black" href="/quote">Request a part</Button>
          </div>
        )}

        {!loading && !loadError && parts.length > 0 && (
          <>
            <p style={{ ...caps, fontSize: "0.62rem", color: "var(--gt-grey-700)", margin: "0 0 1rem" }}>
              {visible.length} {visible.length === 1 ? "part" : "parts"}
              {cat !== "All" ? ` in ${cat}` : ""}
              {query.trim() ? ` matching “${query.trim()}”` : ""}
            </p>

            {visible.length === 0 ? (
              <div style={{ border: "1px solid var(--gt-hairline)", padding: "2rem 1.5rem", background: "var(--gt-grey-100)" }}>
                <DisplayHeading size="md" tone="ink" style={{ fontSize: "1.3rem", marginBottom: "0.6rem" }}>No parts match that</DisplayHeading>
                <p style={{ ...body, maxWidth: "56ch", marginBottom: "1.2rem" }}>
                  Try a different category, or search by SKU or brand instead. If we do not list it, we can still order it in.
                </p>
                <button type="button" onClick={clearFilters} style={chipStyle(false)}>Clear filters</button>
              </div>
            ) : (
              <div className="grid-3">
                {visible.map((p) => (
                  <PartCard key={p.id} part={p} />
                ))}
              </div>
            )}
          </>
        )}
      </Section>

      <Section bg="var(--gt-black)" pad="3rem 1.6rem">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.2rem" }}>
          <DisplayHeading size="lg" tone="white" style={{ fontSize: "2rem", maxWidth: "22ch" }}>
            Cannot find your part? Ask us.
          </DisplayHeading>
          <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
            <Button variant="green" href="/quote">Request a quote</Button>
            <Button variant="light" href="/contact">Talk to the parts desk</Button>
          </div>
        </div>
      </Section>
    </div>
  );
}
