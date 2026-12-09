import React from "react";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { Button } from "@/components/ui/Button";
import { PageHead, Section, Kicker, InfoCards, CtaBand } from "@/components/Shared";

export const metadata = { title: "Insurance repair parts" };

export default function Insurance() {
  return (
    <>
      <PageHead kicker="Insurance" title="Parts for accident repairs." sub="Body, lighting and mechanical parts for insurance jobs, quoted line by line." />
      <Section>
        <Kicker>How to request</Kicker>
        <DisplayHeading size="lg" style={{ marginBottom: "1.4rem" }}>Send us the estimate</DisplayHeading>
        <InfoCards items={[
          ["1. Share the damage list", "Send the repair estimate or list of damaged parts with the VIN."],
          ["2. Receive a quotation", "We price each line so you can pass it to your insurer or garage."],
          ["3. Order once approved", "Confirm the approved lines and we arrange them with you."],
        ]} />
        <p style={{ marginTop: "1.6rem", color: "var(--gt-grey-700)", lineHeight: 1.6, maxWidth: "65ch" }}>
          Claim approval is decided by your insurer. Check which part types your policy allows before ordering.
        </p>
      </Section>
      <CtaBand title="Working on a claim?">
        <Button variant="black" href="/quote">Request a quotation</Button>
      </CtaBand>
    </>
  );
}
