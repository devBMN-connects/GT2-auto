import React from "react";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { Button } from "@/components/ui/Button";
import { PageHead, Section, Kicker, InfoCards, CtaBand } from "@/components/Shared";

export const metadata = { title: "Warranty & returns" };

// TODO: replace the bracketed terms with GT2's real policy before launch.
const TERMS = [
  ["Warranty period", "[Warranty period per part type]"],
  ["Return window", "[Number of days and condition for returns]"],
  ["Not covered", "[Exclusions, e.g. wear items, electrical parts, incorrect fitting]"],
];

export default function Warranty() {
  return (
    <>
      <PageHead kicker="Warranty" title="Warranty and returns." sub="Cover can differ by part and manufacturer. Ask us for the terms of a part before you order it." />
      <Section>
        <Kicker>Our terms</Kicker>
        <InfoCards items={TERMS} />
      </Section>
      <Section bg="var(--gt-grey-100)">
        <Kicker>Making a claim</Kicker>
        <DisplayHeading size="lg" style={{ marginBottom: "1.4rem" }}>What to bring</DisplayHeading>
        <InfoCards items={[
          ["Proof of purchase", "Your invoice or receipt from GT2."],
          ["The part", "The faulty part, with any packaging you still have."],
          ["Fitting details", "Who fitted it, when, and the vehicle's mileage."],
        ]} />
      </Section>
      <CtaBand title="Problem with a part?">
        <Button variant="black" href="/contact">Contact us</Button>
      </CtaBand>
    </>
  );
}
