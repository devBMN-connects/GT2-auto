import React from "react";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { Button } from "@/components/ui/Button";
import { PageHead, Section, Kicker, InfoCards, BrandGrid, CtaBand } from "@/components/Shared";

export const metadata = { title: "About" };

export default function About() {
  return (
    <>
      <PageHead kicker="About GT2" title="One hub for your car's parts." sub="GT2 Auto is an automotive spare parts hub for drivers, workshops and fleets." />
      <Section>
        <div className="grid-14-1">
          <div>
            <Kicker>What we do</Kicker>
            <DisplayHeading size="lg">The right part, matched to the right car.</DisplayHeading>
          </div>
          <p style={{ margin: 0, lineHeight: 1.65, color: "var(--gt-grey-700)" }}>
            The same model can take different parts from one year or engine to the next. Send us your vehicle details or VIN and we match the part before you buy it.
          </p>
        </div>
      </Section>
      <Section bg="var(--gt-grey-100)">
        <Kicker>How we work</Kicker>
        <InfoCards items={[
          ["Fitment first", "We confirm the part against your vehicle before quoting."],
          ["Clear options", "Where there is more than one option, we say what each one is and what it costs."],
          ["Straight answers", "If we can't get a part, we tell you."],
        ]} />
      </Section>
      <Section>
        <Kicker>Makes we cover</Kicker>
        <BrandGrid />
      </Section>
      <CtaBand title="Need a part?">
        <Button variant="black" href="/quote">Request a part</Button>
      </CtaBand>
    </>
  );
}
