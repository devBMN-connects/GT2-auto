import React from "react";
import Link from "next/link";
import { BUSINESS, phoneHref, emailHref } from "@/lib/business";

const link = { textDecoration: "none", fontSize: "0.9rem", color: "var(--gt-grey-300)", lineHeight: 1.5 };
const head = { fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", color: "#fff", marginBottom: "0.3rem" };
const col = { display: "flex", flexDirection: "column", gap: "0.55rem" };

export function Footer() {
  return (
    <footer style={{ background: "var(--gt-black)", color: "#fff" }}>
      <div className="checker" aria-hidden="true" />
      <div className="wrap" style={{ padding: "3rem 1.4rem 5rem" }}>
        <div className="footer-grid">
          <div style={col}>
            <img src="/assets/logo/gt2-logo.png" alt="GT2 Auto spare parts hub" style={{ width: 210 }} />
            <p style={{ ...link, maxWidth: "32ch", margin: "0.6rem 0 0" }}>{BUSINESS.tagline}. Tell us your vehicle and the part you need.</p>
          </div>
          <div style={col}>
            <div style={head}>Shop</div>
            <Link style={link} href="/parts">Shop parts</Link>
            <Link style={link} href="/packages">Service kits</Link>
            <Link style={link} href="/quote">Request a part</Link>
          </div>
          <div style={col}>
            <div style={head}>Company</div>
            <Link style={link} href="/about">About us</Link>
            <Link style={link} href="/warranty">Warranty</Link>
            <Link style={link} href="/blog">Blog</Link>
            <Link style={link} href="/contact">Contact</Link>
          </div>
          <div style={col}>
            <div style={head}>Visit / call</div>
            <span style={link}>{BUSINESS.address}</span>
            <a style={link} href={phoneHref}>{BUSINESS.phone}</a>
            <a style={link} href={emailHref}>{BUSINESS.email}</a>
            <span style={link}>{BUSINESS.hours}</span>
          </div>
        </div>
        <div style={{ marginTop: "2.2rem", paddingTop: "1.2rem", borderTop: "1px solid var(--gt-hairline-light)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.6rem", fontSize: "0.8rem", color: "var(--gt-grey-500)" }}>
          <span>© GT2 Auto Spare Parts Hub. Car makers&apos; names and logos belong to their owners and show the vehicles we supply parts for.</span>
          <Link href="/credits" style={{ color: "var(--gt-grey-500)" }}>Photo credits</Link>
        </div>
      </div>
    </footer>
  );
}
