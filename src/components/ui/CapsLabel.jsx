import React from "react";

const TONES = { ink: "var(--gt-ink)", white: "#fff", accent: "var(--gt-accent-hi)", muted: "var(--gt-grey-500)" };

export function CapsLabel({ children, tone = "ink", dot = false, style = {}, ...rest }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.45rem",
        fontFamily: "var(--font-display)",
        fontWeight: 700,
        fontSize: "0.85rem",
        letterSpacing: "1.2px",
        textTransform: "uppercase",
        lineHeight: 1,
        color: TONES[tone] || tone,
        ...style,
      }}
      {...rest}
    >
      {dot && <span aria-hidden="true" style={{ width: "0.55rem", height: "0.55rem", borderRadius: "50%", background: "var(--gt-accent-hi)", boxShadow: "0 0 12px 2px var(--gt-accent-hi)", flex: "none" }} />}
      {children}
    </span>
  );
}
