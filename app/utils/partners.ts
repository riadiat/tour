import type { Partner, PartnerCategory } from "~/types";

/**
 * Partner sectors in display order. The filter chips render from this list, so
 * adding a sector is a one-line change here plus its label in
 * `home.partners.categories` (ar/en).
 */
export const PARTNER_CATEGORIES: readonly PartnerCategory[] = [
  "hotels",
  "transport",
  "aviation",
  "travel_agencies",
  "camping_gear",
  "caravans",
  "local_gifts",
];

/**
 * Static partner roster until the backend exposes one. Logos live in
 * `public/images/partners/` (exported from Figma at 2x for the 260×120 card).
 */
export const PARTNERS: readonly Partner[] = [
  {
    id: "sedra",
    name: { ar: "فندق سدرة العالمي", en: "Sedra Global Hotel" },
    category: "hotels",
    logo: "/images/partners/sedra.png",
  },
  {
    id: "movenpick",
    name: { ar: "موڤنبيك سيتي ستار جدة", en: "Mövenpick City Star Jeddah" },
    category: "hotels",
    logo: "/images/partners/movenpick.png",
  },
  {
    id: "park-inn",
    name: { ar: "بارك إن جدة", en: "Park Inn by Radisson Jeddah" },
    category: "hotels",
    logo: "/images/partners/park-inn.png",
  },
  {
    id: "swiss-inn",
    name: { ar: "سويس إن", en: "Swiss Inn Hotels & Resorts" },
    category: "hotels",
    logo: "/images/partners/swiss-inn.png",
  },
  {
    id: "skyline",
    name: { ar: "فنادق سكاي لاين", en: "Skyline Hotels" },
    category: "hotels",
    logo: "/images/partners/skyline.png",
  },
  {
    id: "armada",
    name: { ar: "أرمادا رزيدنس", en: "Armada Residence" },
    category: "hotels",
    logo: "/images/partners/armada.png",
  },
  {
    id: "our-habitas",
    name: { ar: "Our Habitas العلا", en: "Our Habitas AlUla" },
    category: "hotels",
    logo: "/images/partners/our-habitas.png",
  },
];
