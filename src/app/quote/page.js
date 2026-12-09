import React from "react";
import { Section, PageHead } from "@/components/Shared";
import QuoteForm from "./QuoteForm";

export const metadata = { title: "Request a part" };

export default async function Quote({ searchParams }) {
  const params = await searchParams;
  const one = (key) => String([params[key]].flat()[0] || "").slice(0, 80);
  const vehicle = [one("make"), one("model"), one("year")].filter(Boolean).join(" ");
  const part = one("part");

  return (
    <>
      <PageHead kicker="Request a part" title="Tell us what you need." sub="Send your vehicle details and the part. We'll check fitment and come back with a price." />
      <Section>
        <div style={{ maxWidth: 780 }}>
          <QuoteForm key={`${vehicle}|${part}`} vehicle={vehicle} part={part} />
        </div>
      </Section>
    </>
  );
}
