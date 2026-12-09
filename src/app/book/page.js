"use client";

import React from "react";
import { Section, PageHead, Field, fieldStyle } from "@/components/Shared";
import { EnquiryForm, FuelToggle } from "@/components/FormHelpers";

export default function Book() {
  return (
    <>
      <PageHead kicker="Book a visit" title="Visit the parts counter." sub="Book a time to match a part, collect an order or talk through what your vehicle needs. We'll confirm the time with you on WhatsApp." />
      <Section>
        <div style={{ maxWidth: 780 }}>
          <EnquiryForm
            submitLabel="Send on WhatsApp"
            build={(f) => ({
              customerName: f.get("customerName"),
              phone: f.get("phone"),
              email: f.get("email"),
              serviceRequested: f.get("reason"),
              vehicleDetails: f.get("vehicle"),
              fuelType: f.get("fuelType"),
              date: f.get("date"),
              time: f.get("time"),
              notes: f.get("notes"),
              source: "I would like to book a visit",
            })}
          >
            <div className="grid-1-1">
              <Field label="Name*"><input name="customerName" style={fieldStyle} required /></Field>
              <Field label="Phone*"><input name="phone" type="tel" style={fieldStyle} required /></Field>
              <Field label="Email"><input name="email" type="email" style={fieldStyle} /></Field>
              <Field label="Vehicle"><input name="vehicle" style={fieldStyle} placeholder="Nissan Patrol 2020" /></Field>
              <Field label="Reason for visit*"><input name="reason" style={fieldStyle} required placeholder="e.g. match a headlamp" /></Field>
              <Field label="Fuel type"><FuelToggle /></Field>
              <Field label="Preferred date"><input name="date" type="date" style={fieldStyle} /></Field>
              <Field label="Preferred time"><input name="time" type="time" style={fieldStyle} /></Field>
            </div>
            <Field label="Notes"><textarea name="notes" style={{ ...fieldStyle, minHeight: 90, resize: "vertical" }} /></Field>
          </EnquiryForm>
        </div>
      </Section>
    </>
  );
}
