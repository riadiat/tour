import { mdiClockOutline, mdiEmailOutline, mdiPhone, mdiWhatsapp } from "@mdi/js";
import type { HomeFooter } from "~/types";

/**
 * Everything the footer shows, mapped into plain view models so the footer
 * components only render. Contact details, store links, socials and the
 * licence number come from `footer` in GET tours/home (shared, deduped fetch);
 * a missing or `null` field hides that item.
 */
export interface FooterLink {
  label: string;
  to: string;
}

export interface FooterLinkGroup {
  title: string;
  links: FooterLink[];
}

export interface FooterContactItem {
  key: string;
  icon: string;
  text: string;
  href: string | null;
}

export interface FooterStoreBadge {
  name: string;
  src: string;
  width: number;
  height: number;
  href: string;
}

export interface FooterSocialLink {
  platform: string;
  label: string;
  /** Local SVG for known platforms; `null` falls back to the label text. */
  icon: string | null;
  href: string;
}

/** Known platforms, in the design's right-to-left order. */
const SOCIAL_PLATFORMS: Record<string, { label: string; icon: string }> = {
  snapchat: { label: "Snapchat", icon: "/icons/social/snapchat.svg" },
  facebook: { label: "Facebook", icon: "/icons/social/facebook.svg" },
  youtube: { label: "YouTube", icon: "/icons/social/youtube.svg" },
  tiktok: { label: "TikTok", icon: "/icons/social/tiktok.svg" },
  instagram: { label: "Instagram", icon: "/icons/social/instagram.svg" },
  linkedin: { label: "LinkedIn", icon: "/icons/social/linkedin.svg" },
  x: { label: "X", icon: "/icons/social/x.svg" },
};
const SOCIAL_ALIASES: Record<string, string> = { twitter: "x" };

/**
 * Official accounts. Always shown, and they win over a URL the API sends for the
 * same platform. Also the Organization `sameAs` in the home page JSON-LD.
 */
export const OFFICIAL_SOCIAL_LINKS: Record<string, string> = {
  instagram: "https://www.instagram.com/jawlatapp.sa",
  x: "https://x.com/jawlatapp_sa",
  tiktok: "https://www.tiktok.com/@jawlatapp.sa",
};
const SOCIAL_ORDER = Object.keys(SOCIAL_PLATFORMS);

function toSocialEntries(raw: HomeFooter["social"]): [string, string][] {
  if (!raw) return [];
  const entries: [string, string | null | undefined][] = Array.isArray(raw)
    ? raw.map((s) => [s.platform ?? s.name ?? "", s.url ?? s.link])
    : Object.entries(raw);
  return entries.filter((e): e is [string, string] => !!e[1]);
}

function rank(platform: string) {
  const i = SOCIAL_ORDER.indexOf(platform);
  return i === -1 ? SOCIAL_ORDER.length : i;
}

export function useFooterContent() {
  const { t } = useI18n();
  const localePath = useLocalePath();
  const { data: home } = useToursHome();
  const { info, links: contactLinks } = useContactInfo();

  const footer = computed(() => home.value?.footer ?? null);
  const contact = computed(() => footer.value?.contact ?? null);

  const newsletterCopy = computed(() => {
    const n = (footer.value?.newsletter ?? null) as { title?: string | null; subtitle?: string | null } | null;
    return {
      title: n?.title || t("footer.newsletter.title"),
      subtitle: n?.subtitle || t("footer.newsletter.subtitle"),
    };
  });

  const licenseText = computed(() => {
    const no = contact.value?.tourism_license_number;
    return no ? t("footer.license_no", { no }) : null;
  });

  // Rendered in order = right-to-left in RTL, next to the brand column.
  const linkGroups = computed<FooterLinkGroup[]>(() => [
    {
      title: t("footer.explore.title"),
      links: [
        { label: t("footer.explore.schedule"), to: localePath("/tours") },
        { label: t("footer.explore.experiences"), to: localePath("/experiences") },
        { label: t("footer.explore.guides"), to: localePath("/guides") },
        { label: t("footer.explore.corporate"), to: localePath("/request") },
        { label: t("footer.explore.about"), to: localePath("/about") },
      ],
    },
    {
      title: t("footer.travelers.title"),
      links: [
        { label: t("footer.travelers.custom"), to: localePath("/request") },
        { label: t("footer.travelers.budget"), to: localePath("/plan") },
        { label: t("footer.travelers.bookings"), to: localePath("/profile") },
        { label: t("footer.travelers.faq"), to: localePath("/faq") },
        { label: t("footer.travelers.refund"), to: localePath("/refund") },
      ],
    },
    {
      title: t("footer.partners.title"),
      links: [
        { label: t("footer.partners.guide"), to: localePath({ path: "/register", query: { as: "guide" } }) },
        { label: t("footer.partners.company"), to: localePath({ path: "/register", query: { as: "company" } }) },
        { label: t("footer.partners.services"), to: localePath("/partner") },
        { label: t("footer.partners.login"), to: localePath("/login") },
      ],
    },
  ]);

  const contactItems = computed<FooterContactItem[]>(() => {
    const c = info.value;
    const l = contactLinks.value;
    const items: (FooterContactItem | null)[] = [
      c.phone ? { key: "phone", icon: mdiPhone, text: c.phone, href: l.phone } : null,
      c.whatsapp ? { key: "whatsapp", icon: mdiWhatsapp, text: c.whatsapp, href: l.whatsapp } : null,
      c.email ? { key: "email", icon: mdiEmailOutline, text: c.email, href: l.email } : null,
      c.hours ? { key: "hours", icon: mdiClockOutline, text: c.hours, href: null } : null,
    ];
    return items.filter((i): i is FooterContactItem => !!i);
  });

  const storeBadges = computed<FooterStoreBadge[]>(() => {
    // Design order, start → end: App Store, then Google Play.
    const badges = [
      { name: "App Store", src: "/icons/stores/app-store.svg", width: 120, height: 40, href: contact.value?.app_store_url },
      { name: "Google Play", src: "/icons/stores/google-play.svg", width: 135, height: 40, href: contact.value?.google_play_url },
    ];
    return badges.filter((b): b is FooterStoreBadge => !!b.href);
  });

  const socialLinks = computed<FooterSocialLink[]>(() => {
    const byPlatform = new Map<string, FooterSocialLink>();
    const add = (key: string, href: string) => {
      const platform = SOCIAL_ALIASES[key.toLowerCase()] ?? key.toLowerCase();
      const known = SOCIAL_PLATFORMS[platform];
      byPlatform.set(platform, { platform, label: known?.label ?? key, icon: known?.icon ?? null, href });
    };
    for (const [key, href] of toSocialEntries(footer.value?.social)) add(key, href);
    for (const [key, href] of Object.entries(OFFICIAL_SOCIAL_LINKS)) add(key, href);
    return [...byPlatform.values()].sort((a, b) => rank(a.platform) - rank(b.platform));
  });

  return { newsletterCopy, licenseText, linkGroups, contactItems, storeBadges, socialLinks };
}
