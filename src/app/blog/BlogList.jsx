"use client";

import React from "react";
import { Card } from "@/components/Shared";
import { CapsLabel } from "@/components/ui/CapsLabel";
import { DisplayHeading } from "@/components/ui/DisplayHeading";

export default function BlogList({ posts }) {
  const [cat, setCat] = React.useState("All");
  const cats = ["All", ...new Set(posts.map((p) => p.cat))];
  const shown = cat === "All" ? posts : posts.filter((p) => p.cat === cat);

  if (!posts.length) return <p>No posts yet.</p>;

  return (
    <>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.6rem" }}>
        {cats.map((c) => (
          <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)} className={`btn ${c === cat ? "btn-black" : "btn-ghost"}`} style={{ padding: "0.5rem 1.2rem", fontSize: "0.9rem" }}>
            {c}
          </button>
        ))}
      </div>
      <div className="grid-3">
        {shown.map((p) => (
          <Card key={p.id} style={{ borderTop: "3px solid var(--gt-accent)" }}>
            <CapsLabel tone="accent">{p.cat}</CapsLabel>
            <DisplayHeading as="h2" size="1.5rem" style={{ margin: "0.7rem 0 0.6rem" }}>{p.title}</DisplayHeading>
            <p style={{ margin: 0, lineHeight: 1.6, color: "var(--gt-grey-700)" }}>{p.excerpt}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
