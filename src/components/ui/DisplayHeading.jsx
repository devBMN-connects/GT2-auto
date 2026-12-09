import React from "react";

const SIZES = { hero: "clamp(2.5rem, 5.4vw, 4.6rem)", xxl: "clamp(2.2rem, 4.6vw, 3.5rem)", lg: "clamp(1.7rem, 3.2vw, 2.4rem)", md: "1.6rem" };
const TONES = { ink: "var(--gt-ink)", white: "#fff", accent: "var(--gt-accent)" };

export function DisplayHeading({ children, size = "md", tone = "ink", as: Tag = "h2", style = {}, ...rest }) {
  return (
    <Tag
      style={{
        margin: 0,
        fontFamily: "var(--font-display)",
        fontWeight: 800,
        letterSpacing: "-0.03em",
        lineHeight: 1.08,
        fontSize: SIZES[size] || size,
        color: TONES[tone] || tone,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
