import React from "react";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { Button } from "@/components/ui/Button";
import { PageHead, Section, Kicker, InfoCards, CtaBand } from "@/components/Shared";

export const metadata = { title: "Services" };

export default function Services() {
  return (
    <>
      <PageHead kicker="Services" title="More than a parts counter." sub="Help with finding, matching and ordering parts for one car or a whole fleet." />
      <Section>
        <Kicker>For drivers</Kicker>
        <DisplayHeading size="lg" style={{ marginBottom: "1.4rem" }}>Find the right part</DisplayHeading>
        <InfoCards items={[
          ["VIN matching", "We identify your exact variant from the chassis number."],
          ["Part sourcing", "If a part isn't listed, send us the details and we'll look for it."],
          ["Service kits", "Filters and wear items grouped for common jobs."],
        ]} />
      </Section>
      <Section bg="var(--gt-grey-100)">
        <Kicker>For business</Kicker>
        <DisplayHeading size="lg" style={{ marginBottom: "1.4rem" }}>Workshops and fleets</DisplayHeading>
        <InfoCards items={[
          ["Workshop supply", "Send a job list and get one quote covering every line."],
          ["Fleet orders", "Repeat service parts for several vehicles in one request."],
          ["Insurance repairs", "Parts lists priced for accident repair estimates."],
        ]} />
      </Section>
      <CtaBand title="Send us your parts list.">
        <Button variant="black" href="/quote">Request a quote</Button>
        <Button variant="light" href="/contact">Contact us</Button>
      </CtaBand>
    </>
  );
}
