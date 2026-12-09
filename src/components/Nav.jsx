"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";

const NAV = [
  ["Home", "/"],
  ["Shop parts", "/parts"],
  ["Service kits", "/packages"],
  ["Services", "/services"],
  ["Insurance", "/insurance"],
  ["Warranty", "/warranty"],
  ["Gallery", "/gallery"],
  ["Blog", "/blog"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="header-row wrap">
        <Link href="/" onClick={close} style={{ display: "block", flex: "none" }}>
          <img src="/assets/logo/gt2-wordmark.png" alt="GT2 Auto spare parts hub" style={{ height: 30, display: "block" }} />
        </Link>
        <div className="header-actions">
          <Button variant="light" href="/book" arrow={false}>Book a visit</Button>
          <Button variant="green" href="/quote">Request a part</Button>
          <button type="button" className="nav-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
            <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" fill="none" aria-hidden="true">
              <path d={open ? "M6 6l12 12M18 6L6 18" : "M3 6h18M3 12h18M3 18h18"} />
            </svg>
          </button>
        </div>
      </div>
      <nav className={`nav-bar wrap ${open ? "open" : ""}`}>
        {NAV.map(([label, path]) => {
          const active = path === "/" ? pathname === "/" : pathname.startsWith(path);
          return (
            <Link key={path} href={path} onClick={close} className={`nav-link ${active ? "active" : ""}`}>{label}</Link>
          );
        })}
        {open && (
          <>
            <Link href="/quote" onClick={close} className="nav-link">Request a part</Link>
            <Link href="/book" onClick={close} className="nav-link">Book a visit</Link>
          </>
        )}
      </nav>
    </header>
  );
}
