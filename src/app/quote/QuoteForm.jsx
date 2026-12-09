"use client";

import React from "react";
import { Field, fieldStyle } from "@/components/Shared";
import { EnquiryForm, FuelToggle } from "@/components/FormHelpers";

export default function QuoteForm({ vehicle, part }) {
  return (
    <EnquiryForm
      submitLabel="Send on WhatsApp"
      build={(f) => ({
        customerName: f.get("customerName"),
        phone: f.get("phone"),
        email: f.get("email"),
        serviceRequested: f.get("part"),
        vehicleDetails: [f.get("vehicle"), f.get("vin") && `VIN ${f.get("vin")}`].filter(Boolean).join(" · "),
        fuelType: f.get("fuelType"),
        notes: f.get("notes"),
        source: "I would like a price for a part",
      })}
    >
      <div className="grid-1-1">
        <Field label="Vehicle (make / model / year)*"><input name="vehicle" style={fieldStyle} required defaultValue={vehicle} placeholder="Toyota Corolla 2021" /></Field>
        <Field label="VIN / chassis number"><input name="vin" style={fieldStyle} maxLength={17} placeholder="17 characters, from your registration card" /></Field>
        <Field label="Part needed*"><input name="part" style={fieldStyle} required defaultValue={part} placeholder="e.g. front brake pads" /></Field>
        <Field label="Fuel type"><FuelToggle /></Field>
        <Field label="Name*"><input name="customerName" style={fieldStyle} required /></Field>
        <Field label="Phone*"><input name="phone" type="tel" style={fieldStyle} required /></Field>
        <Field label="Email"><input name="email" type="email" style={fieldStyle} /></Field>
      </div>
      <Field label="Details"><textarea name="notes" style={{ ...fieldStyle, minHeight: 90, resize: "vertical" }} placeholder="Side, quantity, part number, or anything else" /></Field>
      <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--gt-grey-700)" }}>Have a photo of the part? Attach it in the WhatsApp chat.</p>
    </EnquiryForm>
  );
}
