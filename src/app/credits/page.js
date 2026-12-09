import React from "react";
import { Section, PageHead } from "@/components/Shared";
import CREDITS from "@/data/image-credits.json";

export const metadata = { title: "Photo credits" };

const LICENCE_URLS = {
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 2.5": "https://creativecommons.org/licenses/by/2.5/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};

export default function Credits() {
  return (
    <>
      <PageHead kicker="Photo credits" title="Parts photos." sub="Shop pictures are illustrative and may differ from the part supplied. They come from Wikimedia Commons and have been resized, cropped or padded." />
      <Section>
        <p style={{ fontSize: "0.9rem", lineHeight: 1.5, margin: "0 0 1.2rem" }}>
          3D car model: <a href="https://sketchfab.com/3d-models/bmw-m4-widebody-modified-c6870c570283466ba7948bfbb814ba2f">BMW M4 Widebody Modified</a> by{" "}
          <a href="https://sketchfab.com/VTDAT23">VTDAT23</a>, licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Shown in the home-page workshop; the model is displayed on screen and its parts are not sold.
        </p>
        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "0.8rem" }}>
          {CREDITS.map((c) => (
            <li key={c.file} style={{ display: "flex", gap: "1rem", alignItems: "center", borderBottom: "1px solid var(--gt-hairline)", paddingBottom: "0.8rem" }}>
              <img src={c.file} alt="" width={80} height={60} loading="lazy" style={{ flex: "none" }} />
              <span style={{ fontSize: "0.9rem", lineHeight: 1.5, minWidth: 0, overflowWrap: "anywhere" }}>
                <a href={c.source}>{c.title}</a> by {c.author},{" "}
                {LICENCE_URLS[c.license] ? <a href={LICENCE_URLS[c.license]}>{c.license}</a> : c.license}
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
