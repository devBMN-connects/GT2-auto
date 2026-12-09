"use client";

import React from "react";
import { waLink } from "@/lib/business";
import { Button } from "@/components/ui/Button";
import { DisplayHeading } from "@/components/ui/DisplayHeading";

// Order and wording of the lines in the WhatsApp message.
const LABELS = {
  customerName: "Name",
  phone: "Phone",
  email: "Email",
  serviceRequested: "I need",
  vehicleDetails: "Vehicle",
  fuelType: "Fuel",
  date: "Preferred date",
  time: "Preferred time",
  notes: "Details",
};

/**
 * Enquiry form that opens WhatsApp with the answers typed in. `build` turns the
 * FormData into fields named as in LABELS, with `source` as the opening line.
 * Nothing is stored on the website.
 */
export function EnquiryForm({ build, submitLabel, children }) {
  const [chat, setChat] = React.useState("");

  function onSubmit(e) {
    e.preventDefault();
    const data = build(new FormData(e.currentTarget));
    const lines = Object.entries(LABELS)
      .filter(([key]) => data[key])
      .map(([key, label]) => `${label}: ${String(data[key]).trim()}`);
    const url = waLink([`Hi GT2 Auto, ${data.source}.`, "", ...lines].join("\n"));
    window.open(url, "_blank", "noopener,noreferrer");
    setChat(url);
  }

  return (
    <>
      {chat && (
      <div role="status">
        <DisplayHeading size="md" style={{ marginBottom: "0.8rem" }}>One more step: press send.</DisplayHeading>
        <p style={{ lineHeight: 1.6, color: "var(--gt-grey-700)", maxWidth: "52ch" }}>
          Your message is ready in WhatsApp. It only reaches us once you send it there.
        </p>
        <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap" }}>
          <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-green">Open WhatsApp</a>
          <Button variant="black" arrow={false} onClick={() => setChat("")}>Edit details</Button>
        </div>
      </div>
      )}
      <form onSubmit={onSubmit} hidden={!!chat} style={{ display: chat ? "none" : "flex", flexDirection: "column", gap: "1.1rem" }}>
        {children}
        <div>
          <Button variant="green" type="submit">{submitLabel}</Button>
        </div>
      </form>
    </>
  );
}

export function FuelToggle({ name = "fuelType" }) {
  const [v, setV] = React.useState("Petrol");
  return (
    <div style={{ display: "flex", gap: "0.4rem", width: "100%" }}>
      <input type="hidden" name={name} value={v} />
      {["Petrol", "Diesel", "Hybrid", "EV"].map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={v === o}
          onClick={() => setV(o)}
          style={{
            flex: 1, padding: "0.65rem 0", cursor: "pointer",
            border: `1px solid ${v === o ? "var(--gt-accent)" : "var(--gt-hairline)"}`,
            background: v === o ? "var(--gt-accent)" : "transparent", borderRadius: 999,
            color: v === o ? "#fff" : "var(--gt-ink)",
            fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", fontSize: "0.9rem",
          }}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
