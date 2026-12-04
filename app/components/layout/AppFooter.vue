<template>
  <!-- Deep teal footer — intentionally dark in both themes to match the brand band -->
  <footer class="w-full bg-[#0b3b38] text-white">
    <div class="mx-auto max-w-container px-4 pb-7 pt-12 sm:px-6 md:px-8 md:pt-14 lg:px-12">
      <!-- Newsletter -->
      <div
        class="flex flex-col gap-5 rounded-[20px] bg-white/[0.06] px-5 py-5 sm:px-7 sm:py-6 md:flex-row md:items-center md:justify-between"
      >
        <div class="flex flex-col gap-1 text-start">
          <p class="flex items-center gap-2 text-lg font-bold md:text-xl">
            {{ t("footer.newsletter.title") }}
            <AppIcon :path="mdiEmailFastOutline" :size="22" class="text-[#7ee3dd]" />
          </p>
          <p class="text-sm text-white/75">{{ t("footer.newsletter.subtitle") }}</p>
        </div>

        <form
          class="flex items-center gap-2"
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
            class="h-11 shrink-0 rounded-[12px] bg-[#f47b2b] px-5 text-sm font-bold text-white transition hover:bg-[#e06d20]"
          >
            {{ t("footer.newsletter.submit") }}
          </button>
        </form>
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
              class="h-14 w-auto"
            />
          </NuxtLink>

          <p class="max-w-xs text-sm leading-relaxed text-white/80">
            {{ t("footer.brand_desc") }}
          </p>

          <div class="inline-flex w-fit items-center gap-2 rounded-[10px] bg-white/[0.08] px-3 py-2">
            <AppIcon :path="mdiCheckCircle" :size="16" class="shrink-0 text-[#7ee3dd]" />
            <span class="text-[13px] font-semibold">{{ t("footer.license") }}</span>
          </div>

          <div class="flex flex-wrap gap-2">
            <a
              v-for="store in stores"
              :key="store.name"
              href="#"
              :aria-label="store.name"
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
              class="text-sm text-white/85 transition hover:text-white"
            >
              {{ link.label }}
            </NuxtLink>
          </div>

          <!-- Contact (leftmost in RTL) -->
          <div class="flex flex-col gap-3">
            <h4 class="text-base font-bold text-[#7ee3dd]">{{ t("footer.contact.title") }}</h4>
            <component
              :is="item.href ? 'a' : 'span'"
              v-for="item in contactItems"
              :key="item.key"
              :href="item.href || undefined"
              class="inline-flex items-center gap-2 text-sm text-white/85"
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
          <NuxtLink :to="localePath('/terms')" class="transition hover:text-white">
            {{ t("footer.terms") }}
          </NuxtLink>
          <NuxtLink :to="localePath('/privacy')" class="transition hover:text-white">
            {{ t("footer.privacy") }}
          </NuxtLink>
          <a href="#" class="inline-flex items-center gap-1 transition hover:text-white">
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

const email = ref("");
function onSubscribe() {
  // Placeholder — wire to the newsletter endpoint via useApi() when available.
  email.value = "";
}

const contactItems = computed(() => [
  { key: "phone", icon: mdiPhone, text: t("footer.contact.phone"), href: "tel:920000000" },
  { key: "whatsapp", icon: mdiWhatsapp, text: t("footer.contact.whatsapp"), href: "#" },
  { key: "email", icon: mdiEmailOutline, text: t("footer.contact.email"), href: "mailto:tours@riadiat.sa" },
  { key: "hours", icon: mdiClockOutline, text: t("footer.contact.hours"), href: null as string | null },
]);

// Order follows the design right-to-left: brand, then explore, travelers,
// partners, with the contact column rendered last (leftmost in RTL).
const columns = computed(() => [
  {
    title: t("footer.explore.title"),
    links: [
      { label: t("footer.explore.schedule"), to: "#" },
      { label: t("footer.explore.experiences"), to: "#" },
      { label: t("footer.explore.cities"), to: "#" },
      { label: t("footer.explore.guides"), to: "#" },
      { label: t("footer.explore.corporate"), to: "#" },
    ],
  },
  {
    title: t("footer.travelers.title"),
    links: [
      { label: t("footer.travelers.custom"), to: localePath("/request") },
      { label: t("footer.travelers.budget"), to: localePath("/plan") },
      { label: t("footer.travelers.bookings"), to: "#" },
      { label: t("footer.travelers.faq"), to: localePath("/faq") },
      { label: t("footer.travelers.refund"), to: localePath("/refund") },
    ],
  },
  {
    title: t("footer.partners.title"),
    links: [
      { label: t("footer.partners.guide"), to: "#" },
      { label: t("footer.partners.company"), to: "#" },
      { label: t("footer.partners.services"), to: "#" },
      { label: t("footer.partners.login"), to: "#" },
    ],
  },
]);

const stores = [
  { name: "Google Play", icon: mdiGooglePlay },
  { name: "App Store", icon: mdiApple },
];

const socials = [
  { label: "X", href: "#" },
  { label: "in", href: "#" },
  { label: "IG", href: "#" },
  { label: "TikTok", href: "#" },
  { label: "YT", href: "#" },
];
</script>
