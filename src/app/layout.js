import React from "react";
import { Inter, Sora } from "next/font/google";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { WhatsApp } from "@/components/Shared";
import { Effects } from "@/components/Effects";
import { BUSINESS, businessJsonLd, whatsappUrl } from "@/lib/business";
import "@/styles/styles.css";

const text = Inter({ subsets: ["latin"], variable: "--font-text" });
const display = Sora({ subsets: ["latin"], variable: "--font-sora" });

const TITLE = "GT2 Auto — Complete Automotive Spare Parts Hub";
const DESCRIPTION = "GT2 Auto spare parts hub: filters, brakes, engine, suspension, electrical, cooling and body parts. Send your vehicle details and get a quote.";

export const metadata = {
  metadataBase: new URL(BUSINESS.siteUrl),
  title: { default: TITLE, template: "%s — GT2 Auto" },
  description: DESCRIPTION,
  openGraph: { type: "website", siteName: BUSINESS.name, title: TITLE, description: DESCRIPTION, locale: "en_AE", images: ["/assets/logo/gt2-share.jpg"] },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${text.variable} ${display.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd()).replace(/</g, "\\u003c") }}
        />
        <Effects />
          <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
            <Nav />
            <main style={{ flex: 1 }}>{children}</main>
            <Footer />
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat with GT2 Auto on WhatsApp" className="whatsapp-float">
              <WhatsApp size={24} color="#fff" />
            </a>
          </div>
      </body>
    </html>
  );
}
