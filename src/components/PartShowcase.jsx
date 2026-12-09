import React from "react";
import Image from "next/image";
import { Kicker } from "@/components/Shared";
import { DisplayHeading } from "@/components/ui/DisplayHeading";
import { askFor } from "@/lib/business";

// Several tiles reuse the closest existing photo until category-specific ones are added.
// brakes, lighting and workshop are CC0 (Unsplash, via Wikimedia Commons).
// The others reuse shop photos, which are listed on /credits.
const TILES = [
  { title: "Engine Parts", text: "قطع غيار المحرك", image: "/assets/parts/spark-plugs.jpg" },
  { title: "Transmission & Gearbox", text: "ناقل الحركة والقير", image: "/assets/parts/drive-belt.jpg" },
  { title: "Suspension & Steering", text: "نظام التعليق والتوجيه", image: "/assets/parts/shock-absorber.jpg" },
  { title: "Brake System", text: "نظام الفرامل", image: "/assets/showcase/brakes.jpg" },
  { title: "Electrical & Electronic Parts", text: "الكهرباء والإلكترونيات", image: "/assets/parts/alternator.jpg" },
  { title: "Cooling System", text: "نظام التبريد", image: "/assets/parts/radiator.jpg" },
  { title: "Air Conditioning", text: "نظام التكييف", image: "/assets/parts/cabin-filter.jpg" },
  { title: "Body & Exterior Parts", text: "قطع الهيكل الخارجي", image: "/assets/parts/side-mirror.jpg" },
  { title: "Lighting System", text: "نظام الإضاءة", image: "/assets/showcase/lighting.jpg" },
  { title: "Filters & Fluids", text: "الفلاتر والزيوت والسوائل", image: "/assets/parts/oil-filter.jpg" },
  { title: "Interior Accessories", text: "قطع الداخلية والإكسسوارات", image: "/assets/showcase/workshop.jpg" },
  { title: "Fuel & Exhaust System", text: "نظام الوقود والعادم", image: "/assets/parts/air-filter.jpg" },
  { title: "Performance & Tuning", text: "الأداء والتعديل", image: "/assets/parts/brake-disc.jpg" },
  { title: "Engine Oils & Fuel Treatments", text: "زيوت المحركات ومعالجات الوقود", image: "/assets/parts/oil-filter.jpg" },
  { title: "Engine Treatments", text: "معالجات المحرك", image: "/assets/parts/water-pump.jpg" },
  { title: "Car Accessories", text: "إكسسوارات السيارات", image: "/assets/parts/car-battery.jpg" },
];

export function PartShowcase() {
  return (
    <section className="showcase-section">
      <div className="section-inner">
        <Kicker tone="white">Spare parts</Kicker>
        <DisplayHeading size="lg" tone="white" style={{ marginBottom: "1.6rem" }}>Shop by what you see</DisplayHeading>
        <div className="showcase">
          {TILES.map((t) => (
            <a key={t.title} href={askFor(`${t.title} parts`)} target="_blank" rel="noopener noreferrer" className="shot">
              <Image src={t.image} alt="" fill sizes="(max-width: 900px) 50vw, 300px" />
              <span className="shot-label">
                <strong>{t.title}</strong>
                <span dir="rtl">{t.text}</span>
                <em>Ask on WhatsApp →</em>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
