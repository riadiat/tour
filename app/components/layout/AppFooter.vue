<template>
  <footer class="w-full">
    <!-- Dark main band (intentionally dark in both themes) -->
    <section class="bg-[#26262a] text-white">
      <div class="mx-auto max-w-container px-4 py-14 md:px-8 lg:px-12">
        <div class="flex flex-col gap-10 md:flex-row md:justify-between">
          <!-- Brand -->
          <div class="max-w-xs">
            <NuxtLink
              :to="localePath('/')"
              class="mb-4 inline-flex items-center gap-2 text-2xl font-extrabold text-primary"
            >
              <AppIcon :path="mdiMapMarkerRadius" :size="26" />
              {{ t("brand") }}
            </NuxtLink>
            <p class="text-sm leading-relaxed text-white/60">
              {{
                locale === "ar"
                  ? "اكتشف أجمل الوجهات واحجز جولتك القادمة بسهولة."
                  : "Discover the finest destinations and book your next tour with ease."
              }}
            </p>
          </div>

          <!-- Link columns -->
          <div class="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div v-for="col in columns" :key="col.title">
              <h4 class="mb-4 font-bold text-primary">{{ col.title }}</h4>
              <ul class="flex flex-col gap-3">
                <li v-for="link in col.links" :key="link.to">
                  <NuxtLink
                    :to="link.to"
                    class="text-sm text-white/80 transition hover:text-primary"
                  >
                    {{ link.label }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>

          <!-- App download -->
          <div>
            <h4 class="mb-4 font-bold text-primary">{{ t("footer.app_title") }}</h4>
            <div class="flex flex-col gap-3">
              <a
                v-for="store in stores"
                :key="store.name"
                href="#"
                class="flex items-center gap-2 rounded-control border border-white/25 px-4 py-2.5 transition hover:bg-white/10"
                :aria-label="store.name"
              >
                <AppIcon :path="store.icon" :size="22" />
                <span class="flex flex-col leading-none">
                  <small class="text-[0.6rem] uppercase tracking-wide text-white/70">{{ store.small }}</small>
                  <strong class="text-sm">{{ store.name }}</strong>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Legal strip (themed) -->
    <section class="border-t border-border bg-surface-muted">
      <div
        class="mx-auto flex max-w-container flex-col items-center gap-4 px-4 py-6 text-sm text-fg-muted md:flex-row md:justify-between md:px-8 lg:px-12"
      >
        <p>© {{ year }} {{ t("brand") }}. {{ t("footer.rights") }}.</p>

        <div class="flex items-center gap-5">
          <NuxtLink :to="localePath('/terms')" class="transition hover:text-primary-deep">
            {{ t("footer.terms") }}
          </NuxtLink>
          <NuxtLink :to="localePath('/privacy')" class="transition hover:text-primary-deep">
            {{ t("footer.privacy") }}
          </NuxtLink>
        </div>

        <div class="flex items-center gap-1">
          <a
            v-for="social in socials"
            :key="social.label"
            :href="social.href"
            :aria-label="social.label"
            target="_blank"
            rel="noopener"
            class="flex h-9 w-9 items-center justify-center rounded-full text-fg-muted transition hover:text-primary"
          >
            <AppIcon :path="social.icon" :size="20" />
          </a>
        </div>
      </div>
    </section>
  </footer>
</template>

<script setup lang="ts">
import {
  mdiMapMarkerRadius,
  mdiGooglePlay,
  mdiApple,
  mdiInstagram,
  mdiYoutube,
  mdiFacebook,
  mdiTwitter,
} from "@mdi/js";

const { t, locale } = useI18n();
const localePath = useLocalePath();

const year = new Date().getFullYear();

const columns = computed(() => [
  {
    title: t("footer.about_title"),
    links: [
      { label: t("nav.about"), to: localePath("/about") },
      { label: t("footer.terms"), to: localePath("/terms") },
      { label: t("footer.privacy"), to: localePath("/privacy") },
    ],
  },
  {
    title: t("footer.explore_title"),
    links: [
      { label: t("nav.tours"), to: localePath("/tours") },
      { label: t("nav.destinations"), to: localePath("/destinations") },
      { label: t("nav.contact"), to: localePath("/contact") },
    ],
  },
  {
    title: t("footer.support_title"),
    links: [
      { label: t("footer.faq"), to: localePath("/faq") },
      { label: t("nav.contact"), to: localePath("/contact") },
    ],
  },
]);

const stores = [
  { name: "Google Play", small: "Get it on", icon: mdiGooglePlay },
  { name: "App Store", small: "Download on the", icon: mdiApple },
];

const socials = [
  { label: "Instagram", href: "#", icon: mdiInstagram },
  { label: "YouTube", href: "#", icon: mdiYoutube },
  { label: "Facebook", href: "#", icon: mdiFacebook },
  { label: "X", href: "#", icon: mdiTwitter },
];
</script>
