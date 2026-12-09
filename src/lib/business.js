/**
 * GT2's business details, in one place.
 *
 * Replace every value written in [square brackets]. The header, footer, contact
 * page, WhatsApp button and search-engine data all read from here.
 */
export const BUSINESS = {
  name: "GT2 Auto Spare Parts Hub",
  shortName: "GT2 Auto",
  tagline: "Complete automotive spare parts hub",

  address: "[Shop address]",
  phone: "[Phone number]", // e.g. "+971 50 000 0000"
  whatsapp: "+91 9778580349", // temporary number; include the country code
  email: "[Email address]",
  hours: "[Opening hours]",

  /** Google Maps "embed a map" src URL. The map is hidden until this is set. */
  mapEmbedUrl: "",
  /** Link that opens the shop in Google Maps. */
  mapUrl: "",

  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200",
};

export const isSet = (value) => !!value && !value.startsWith("[");

const digits = (value) => value.replace(/\D/g, "");

export const phoneHref = isSet(BUSINESS.phone) ? `tel:+${digits(BUSINESS.phone)}` : "/contact";
export const whatsappUrl = isSet(BUSINESS.whatsapp) ? `https://wa.me/${digits(BUSINESS.whatsapp)}` : "/contact";
/** WhatsApp chat with the message already typed in. Open it in a new tab. */
export const waLink = (message) => (isSet(BUSINESS.whatsapp) ? `${whatsappUrl}?text=${encodeURIComponent(message)}` : "/contact");
export const askFor = (item) => waLink(`Hi GT2 Auto, I'm looking for: ${item}. My vehicle is: `);

export const emailHref = isSet(BUSINESS.email) ? `mailto:${BUSINESS.email}` : "/contact";

/** schema.org record. Unfilled placeholders are left out rather than published. */
export function businessJsonLd() {
  const record = {
    "@context": "https://schema.org",
    "@type": "AutoPartsStore",
    name: BUSINESS.name,
    url: BUSINESS.siteUrl,
    logo: `${BUSINESS.siteUrl}/assets/logo/gt2-share.jpg`,
  };
  if (isSet(BUSINESS.phone)) record.telephone = BUSINESS.phone;
  if (isSet(BUSINESS.email)) record.email = BUSINESS.email;
  if (isSet(BUSINESS.address)) record.address = BUSINESS.address;
  return record;
}
