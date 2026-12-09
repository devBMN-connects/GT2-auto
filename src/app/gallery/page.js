import React from "react";
import fs from "fs/promises";
import path from "path";
import { connection } from "next/server";
import { PageHead, Section } from "@/components/Shared";

export const metadata = { title: "Gallery" };

// Drop photos into public/assets/gallery and they appear here.
async function photos() {
  try {
    const files = await fs.readdir(path.join(process.cwd(), "public/assets/gallery"));
    return files.filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f)).sort();
  } catch {
    return [];
  }
}

export default async function Gallery() {
  await connection();
  const files = await photos();
  const tiles = files.length
    ? files.map((f) => ({ src: `/assets/gallery/${encodeURIComponent(f)}`, alt: f.replace(/\.\w+$/, "").replace(/[-_]+/g, " ") }))
    : Array.from({ length: 6 }, () => ({ src: "/assets/placeholder.png", alt: "Photo coming soon" }));

  return (
    <>
      <PageHead kicker="Gallery" title="Inside the hub." sub="Our shop, stock and team." />
      <Section>
        <div className="grid-3">
          {tiles.map((t, i) => (
            <img key={i} src={t.src} alt={t.alt} loading="lazy" style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", display: "block" }} />
          ))}
        </div>
      </Section>
    </>
  );
}
