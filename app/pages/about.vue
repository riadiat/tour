<template>
  <div>
    <!-- Hero — brand dark band with inline breadcrumb (start-aligned, natural RTL flow) -->
    <section
      class="relative isolate overflow-hidden bg-primary-darkest text-white"
      aria-labelledby="about-hero-title"
    >
      <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_120%_at_85%_0%,rgba(255,255,255,0.1),transparent_60%)]"
        aria-hidden="true"
      />

      <div class="mx-auto w-full max-w-container px-4 py-10 md:px-8 md:py-14 lg:px-12">
        <nav class="flex items-center gap-2 text-sm" :aria-label="t('legal.common.breadcrumb_home')">
          <NuxtLink :to="localePath('/')" class="text-white/70 transition hover:text-white">
            {{ t("legal.common.breadcrumb_home") }}
          </NuxtLink>
          <AppIcon :path="mdiChevronLeft" :size="16" class="text-white/40 ltr:rotate-180" />
          <span class="text-white/90" aria-current="page">{{ t("about.breadcrumb") }}</span>
        </nav>

        <h1 id="about-hero-title" class="mt-6 text-4xl font-bold leading-tight md:text-5xl">
          {{ t("about.hero.title") }}
        </h1>
        <p class="mt-3 max-w-2xl text-base leading-7 text-white/80 md:text-lg">
          {{ t("about.hero.subtitle") }}
        </p>
      </div>
    </section>

    <!-- Body — two columns: main content (start) + aside (end) -->
    <section class="bg-surface">
      <div class="mx-auto w-full max-w-container px-4 py-12 md:px-8 md:py-16 lg:px-12">
        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <!-- Main content -->
          <div class="flex flex-col gap-12 md:gap-14">
            <!-- Our story -->
            <section aria-labelledby="about-story-title">
              <h2 id="about-story-title" class="text-2xl font-bold text-fg md:text-3xl">
                {{ t("about.story.title") }}
              </h2>
              <p class="mt-4 text-lg leading-8 text-fg-muted">{{ t("about.story.body") }}</p>
            </section>

            <!-- What we do -->
            <section aria-labelledby="about-what-title">
              <h2 id="about-what-title" class="text-2xl font-bold text-fg md:text-3xl">
                {{ t("about.what.title") }}
              </h2>
              <ul class="mt-5 flex flex-col gap-4">
                <li
                  v-for="item in whatItems"
                  :key="item"
                  class="flex items-start gap-3 text-lg leading-7 text-fg-muted"
                >
                  <span class="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </section>

            <!-- Why Joulat -->
            <section aria-labelledby="about-why-title">
              <h2 id="about-why-title" class="text-2xl font-bold text-fg md:text-3xl">
                {{ t("about.why.title") }}
              </h2>
              <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <article
                  v-for="card in whyCards"
                  :key="card.key"
                  class="rounded-card border border-border bg-surface p-6 shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <h3 class="text-xl font-bold text-primary-deep">
                    {{ t(`about.why.items.${card.key}.title`) }}
                  </h3>
                  <p class="mt-3 leading-7 text-fg-muted">
                    {{ t(`about.why.items.${card.key}.body`) }}
                  </p>
                </article>
              </div>
            </section>

            <!-- Part of Riadiat -->
            <section aria-labelledby="about-riadiat-title">
              <h2 id="about-riadiat-title" class="text-2xl font-bold text-fg md:text-3xl">
                {{ t("about.riadiat.title") }}
              </h2>
              <p class="mt-4 text-lg leading-8 text-fg-muted">{{ t("about.riadiat.body") }}</p>
            </section>
          </div>

          <!-- Aside — pages nav + help card -->
          <aside class="h-fit lg:sticky lg:top-24">
            <div class="rounded-card border border-border bg-surface p-6 shadow-card">
              <h2 class="text-lg font-bold text-fg">{{ t("about.sidebar.title") }}</h2>

              <nav class="mt-4 flex flex-col gap-1">
                <NuxtLink
                  v-for="link in sideLinks"
                  :key="link.label"
                  :to="link.to"
                  class="rounded-lg px-3 py-2.5 text-[15px] transition"
                  :class="link.active
                    ? 'bg-primary/10 font-bold text-primary-deep'
                    : 'text-fg-muted hover:bg-surface-muted hover:text-fg'"
                  :aria-current="link.active ? 'page' : undefined"
                >
                  {{ link.label }}
                </NuxtLink>
              </nav>

              <div class="mt-5 rounded-card bg-primary/5 p-4">
                <p class="font-bold text-fg">{{ t("about.sidebar.help_title") }}</p>
                <p class="mt-1.5 text-sm leading-6 text-fg-muted">
                  {{ t("about.sidebar.help_text") }}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();

useSeoMeta({
  title: () => t("about.seo_title"),
  description: () => t("about.seo_description"),
});

// "وش نسوي" bullet list — copy is localized as numbered keys to keep both
// locale files flat and in sync.
const whatItems = computed(() =>
  [1, 2, 3, 4].map((n) => t(`about.what.item_${n}`))
);

// "ليش جولات" cards — structure (key) in code; copy localized.
const whyCards = [
  { key: "guides" },
  { key: "payment" },
  { key: "content" },
] as const;

// "صفحات تهمك" nav. Labels reuse the footer strings so they stay in one place.
// faq/refund have no routes yet (placeholders, matching AppFooter).
const sideLinks = computed(() => [
  { label: t("about.breadcrumb"), to: localePath("/about"), active: true },
  { label: t("footer.terms"), to: localePath("/terms"), active: false },
  { label: t("footer.privacy"), to: localePath("/privacy"), active: false },
  { label: t("footer.travelers.refund"), to: "#", active: false },
  { label: t("footer.travelers.faq"), to: "#", active: false },
]);
</script>
