"use client";

import React from "react";
import { Button } from "@/components/ui/Button";
import { PageHead, Section, Field, fieldStyle, Kicker } from "@/components/Shared";
import { EnquiryForm } from "@/components/FormHelpers";
import { BUSINESS, isSet, whatsappUrl } from "@/lib/business";

export default function Contact() {
  const details = [
    ["Shop", BUSINESS.address],
    ["Phone", BUSINESS.phone],
    ["WhatsApp", BUSINESS.whatsapp],
    ["Email", BUSINESS.email],
    ["Hours", BUSINESS.hours],
  ];

  return (
    <>
      <PageHead kicker="Contact" title="Talk to the parts desk." sub="Call, message or visit. For a price on a specific part, use the part request form." />
      <Section>
        <div className="grid-1-1" style={{ gap: "3rem" }}>
          <div>
            <Kicker>Find us</Kicker>
            <div style={{ marginBottom: "1.4rem" }}>
              {details.map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.8rem 0", borderBottom: "1px solid var(--gt-hairline)" }}>
                  <span style={{ fontWeight: 700 }}>{k}</span>
                  <span style={{ textAlign: "right", color: "var(--gt-grey-700)" }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap", marginBottom: "1.4rem" }}>
              {isSet(BUSINESS.whatsapp) && <Button variant="green" href={whatsappUrl}>Chat on WhatsApp</Button>}
              {BUSINESS.mapUrl && <Button variant="ghost" href={BUSINESS.mapUrl}>Open in Google Maps</Button>}
            </div>
            {BUSINESS.mapEmbedUrl && (
              <iframe title={`${BUSINESS.name} on Google Maps`} src={BUSINESS.mapEmbedUrl} loading="lazy" style={{ border: 0, width: "100%", height: 260 }} />
            )}
          </div>
          <div>
            <Kicker>Send a message</Kicker>
            <EnquiryForm
              submitLabel="Send on WhatsApp"
              build={(f) => ({
                customerName: f.get("customerName"),
                phone: f.get("phone"),
                email: f.get("email"),
                notes: f.get("notes"),
                source: "I have a question",
              })}
            >
              <div className="grid-1-1">
                <Field label="Name*"><input name="customerName" style={fieldStyle} required /></Field>
                <Field label="Phone*"><input name="phone" type="tel" style={fieldStyle} required /></Field>
              </div>
              <Field label="Email"><input name="email" type="email" style={fieldStyle} /></Field>
              <Field label="Message*"><textarea name="notes" style={{ ...fieldStyle, minHeight: 130, resize: "vertical" }} required /></Field>
            </EnquiryForm>
          </div>
        </div>
      </Section>
    </>
  );
}
