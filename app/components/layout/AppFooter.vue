<template>
  <!-- Deep teal footer — intentionally dark in both themes to match the brand band -->
  <footer class="w-full bg-[#0b3b38] text-white">
    <div class="mx-auto max-w-container px-4 pb-7 pt-12 sm:px-6 md:px-8 md:pt-14 lg:px-12">
      <!-- Newsletter -->
      <div
        class="flex flex-col gap-5 rounded-[20px] bg-white/[0.06] px-5 py-5 sm:px-7 sm:py-6 md:flex-row md:flex-wrap md:items-center md:justify-between"
      >
        <div class="flex flex-col gap-1 text-start">
          <p class="flex items-center gap-2 text-lg font-bold md:text-xl">
            {{ newsletterCopy.title }}
            <AppIcon :path="mdiEmailFastOutline" :size="22" class="text-[#7ee3dd]" />
          </p>
          <p class="text-sm text-white/75">{{ newsletterCopy.subtitle }}</p>
        </div>

        <form
          class="flex items-center gap-2"
          novalidate
          @submit.prevent="onSubscribe"
        >
          <input
            v-model="email"
            type="email"
            :placeholder="t('footer.newsletter.placeholder')"
            :aria-label="t('footer.newsletter.placeholder')"
            class="h-11 w-full min-w-0 rounded-[12px] bg-white px-4 text-sm text-[#344054] outline-none placeholder:text-[#98a2b3] md:w-72"
          />
          <button
            type="submit"
            :disabled="subscribing"
            class="h-11 shrink-0 rounded-[12px] bg-[#f47b2b] px-5 text-sm font-bold text-white transition hover:bg-[#e06d20] disabled:opacity-60"
          >
            {{ t("footer.newsletter.submit") }}
          </button>
        </form>
        <p
          v-if="subscribeStatus"
          role="status"
          class="text-sm md:basis-full md:text-end"
          :class="subscribeStatus === 'success' ? 'text-[#7ee3dd]' : 'text-[#ffb4a2]'"
        >
          {{ subscribeMessage || t(`footer.newsletter.${subscribeStatus}`) }}
        </p>
      </div>

      <!-- Columns -->
      <div class="mt-12 flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-12">
        <!-- Brand (start of row on desktop = right in RTL, top on mobile) -->
        <div class="flex flex-col gap-4 lg:w-[340px] lg:shrink-0">
          <NuxtLink :to="localePath('/')" :aria-label="t('footer.logo_alt')" class="inline-flex">
            <NuxtImg
              src="/brand/logo-dark.svg"
              :alt="t('footer.logo_alt')"
              width="176"
              height="64"
              loading="lazy"
              class="h-14 w-auto"
            />
          </NuxtLink>

          <p class="max-w-xs text-sm leading-relaxed text-white/80">
            {{ t("footer.brand_desc") }}
          </p>

          <div
            v-if="licenseText"
            class="inline-flex w-fit items-center gap-2 rounded-[10px] bg-white/[0.08] px-3 py-2"
          >
            <AppIcon :path="mdiCheckCircle" :size="16" class="shrink-0 text-[#7ee3dd]" />
            <span class="text-[13px] font-semibold">{{ licenseText }}</span>
          </div>

          <div class="flex flex-wrap gap-2">
            <a
              v-for="store in stores"
              :key="store.name"
              :href="store.href"
              :aria-label="store.name"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-2 rounded-[10px] border border-white/40 px-3.5 py-2 text-[13px] font-semibold transition hover:bg-white/10"
            >
              <AppIcon :path="store.icon" :size="18" />
              {{ store.name }}
            </a>
          </div>
        </div>

        <!-- Link columns (RTL: explore nearest the brand on the right, contact on the left) -->
        <div class="grid flex-1 grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 lg:gap-8">
          <!-- Explore / Travelers / Partners -->
          <div v-for="col in columns" :key="col.title" class="flex flex-col gap-3">
            <h4 class="text-base font-bold text-[#7ee3dd]">{{ col.title }}</h4>
            <NuxtLink
              v-for="link in col.links"
              :key="link.label"
              :to="link.to"
              class="-my-1.5 py-1.5 text-sm text-white/85 transition hover:text-white"
            >
              {{ link.label }}
            </NuxtLink>
          </div>

          <!-- Contact (leftmost in RTL) -->
          <div v-if="contactItems.length" class="flex flex-col gap-3">
            <h4 class="text-base font-bold text-[#7ee3dd]">{{ t("footer.contact.title") }}</h4>
            <component
              :is="item.href ? 'a' : 'span'"
              v-for="item in contactItems"
              :key="item.key"
              :href="item.href || undefined"
              class="-my-1.5 inline-flex items-center gap-2 py-1.5 text-sm text-white/85"
              :class="item.href ? 'transition hover:text-white' : ''"
            >
              <AppIcon :path="item.icon" :size="16" class="shrink-0 text-[#7ee3dd]" />
              <span dir="ltr" class="truncate">{{ item.text }}</span>
            </component>
          </div>
        </div>
      </div>

      <!-- Divider -->
      <div class="mt-12 h-px w-full bg-white/15"></div>

      <!-- Bottom bar -->
      <div
        class="mt-6 flex flex-col items-center gap-4 text-[13px] md:flex-row md:justify-between"
      >
        <p class="order-last text-white/75 md:order-none">{{ t("footer.copyright", { year }) }}</p>

        <div class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-white/75">
          <NuxtLink :to="localePath('/terms')" class="-my-1 py-1 transition hover:text-white">
            {{ t("footer.terms") }}
          </NuxtLink>
          <NuxtLink :to="localePath('/privacy')" class="-my-1 py-1 transition hover:text-white">
            {{ t("footer.privacy") }}
          </NuxtLink>
          <a
            href="https://riadiat.sa"
            target="_blank"
            rel="noopener"
            class="-my-1 inline-flex items-center gap-1 py-1 transition hover:text-white"
          >
            {{ t("footer.platform") }}
            <AppIcon :path="mdiArrowTopRight" :size="14" />
          </a>
        </div>

        <div class="flex items-center gap-4 font-bold text-white/80">
          <a
            v-for="social in socials"
            :key="social.label"
            :href="social.href"
            :aria-label="social.label"
            target="_blank"
            rel="noopener"
            class="transition hover:text-[#7ee3dd]"
          >
            {{ social.label }}
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import {
  mdiEmailFastOutline,
  mdiPhone,
  mdiWhatsapp,
  mdiEmailOutline,
  mdiClockOutline,
  mdiCheckCircle,
  mdiGooglePlay,
  mdiApple,
  mdiArrowTopRight,
} from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();

const year = new Date().getFullYear();

// Contact details, store links and socials come only from the `footer` section
// of GET /api/v1/tours/home (shared, deduped fetch). A missing or `null` field
// hides that item.
const { data: home } = useToursHome();
const footer = computed(() => home.value?.footer ?? null);
const contact = computed(() => footer.value?.contact ?? null);

function pick(key: keyof NonNullable<typeof contact.value>) {
  return contact.value?.[key] || null;
}

const licenseText = computed(() => {
  const no = pick("tourism_license_number");
  return no ? t("footer.license_no", { no }) : null;
});

// Newsletter: POST /api/v1/newsletter { email } through the shared client
// (baseURL = /api/v1); `footer.newsletter.endpoint` now says the same path, so
// only the copy is read from the payload. 422 = invalid or already subscribed
// (`errors.email`), 429 after 5/min per IP.
interface NewsletterInfo {
  title?: string | null;
  subtitle?: string | null;
}
const newsletter = computed(() => (footer.value?.newsletter ?? null) as NewsletterInfo | null);
const newsletterCopy = computed(() => ({
  title: newsletter.value?.title || t("footer.newsletter.title"),
  subtitle: newsletter.value?.subtitle || t("footer.newsletter.subtitle"),
}));

const api = useApi();
const email = ref("");
const subscribing = ref(false);
type SubscribeStatus = "success" | "invalid" | "duplicate" | "error";
const subscribeStatus = ref<SubscribeStatus | null>(null);
/** The backend's own (localized) validation message, when it sends one. */
const subscribeMessage = ref<string | null>(null);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function onSubscribe() {
  if (subscribing.value) return;
  subscribeMessage.value = null;
  const value = email.value.trim();
  if (!EMAIL_RE.test(value)) {
    subscribeStatus.value = "invalid";
    return;
  }
  subscribing.value = true;
  subscribeStatus.value = null;
  try {
    await api("newsletter", { method: "POST", body: { email: value } });
    subscribeStatus.value = "success";
    email.value = "";
  } catch (err) {
    const { status, fields } = parseAuthError(err);
    const throttled = rateLimitMessage(err, t);
    if (throttled) {
      subscribeStatus.value = "error";
      subscribeMessage.value = throttled;
    } else if (status === 409) {
      subscribeStatus.value = "duplicate";
    } else if (status === 422) {
      // Laravel validation: invalid format or already subscribed (unique
      // rule) — both arrive as `errors.email`; show the server's wording.
      subscribeStatus.value = "invalid";
      subscribeMessage.value = fields.email || null;
    } else {
      subscribeStatus.value = "error";
    }
  } finally {
    subscribing.value = false;
  }
}

// Same source as /contact and the legal help box (useContactInfo).
const { info: contactInfo, links: contactLinks } = useContactInfo();
const contactItems = computed(() => {
  const c = contactInfo.value;
  const l = contactLinks.value;
  return [
    c.phone && { key: "phone", icon: mdiPhone, text: c.phone, href: l.phone },
    c.whatsapp && { key: "whatsapp", icon: mdiWhatsapp, text: c.whatsapp, href: l.whatsapp },
    c.email && { key: "email", icon: mdiEmailOutline, text: c.email, href: l.email },
    c.hours && { key: "hours", icon: mdiClockOutline, text: c.hours, href: null as string | null },
  ].filter(Boolean) as { key: string; icon: string; text: string; href: string | null }[];
});

// Order follows the design right-to-left: brand, then explore, travelers,
// partners, with the contact column rendered last (leftmost in RTL).
// Only pages that exist are linked. City experiences / city guides live under
// /cities/:id/… with no site-wide index yet, so they're left out until one ships.
const columns = computed<{ title: string; links: { label: string; to: string }[] }[]>(() => [
  {
    title: t("footer.explore.title"),
    links: [
      { label: t("footer.explore.schedule"), to: localePath("/tours") },
      { label: t("footer.explore.guides"), to: localePath("/guides") },
      { label: t("footer.explore.corporate"), to: localePath("/request") },
      { label: t("footer.explore.about"), to: localePath("/about") },
      { label: t("footer.explore.contact"), to: localePath("/contact") },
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

const stores = computed(() =>
  [
    { name: "Google Play", icon: mdiGooglePlay, href: pick("google_play_url") },
    { name: "App Store", icon: mdiApple, href: pick("app_store_url") },
  ].filter((s): s is { name: string; icon: string; href: string } => !!s.href)
);

// Short labels for known platforms; anything else shows its own name.
const SOCIAL_LABELS: Record<string, string> = {
  x: "X",
  twitter: "X",
  linkedin: "in",
  instagram: "IG",
  tiktok: "TikTok",
  youtube: "YT",
  snapchat: "Snap",
  facebook: "f",
};
const socials = computed(() => {
  const raw = footer.value?.social;
  if (!raw) return [];
  const entries: [string, string | null | undefined][] = Array.isArray(raw)
    ? raw.map((s) => [s.platform ?? s.name ?? "", s.url ?? s.link])
    : Object.entries(raw);
  return entries
    .filter(([, href]) => !!href)
    .map(([key, href]) => ({
      label: SOCIAL_LABELS[key.toLowerCase()] ?? key,
      href: href as string,
    }));
});
</script>
