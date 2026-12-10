<template>
  <section class="bg-bg" aria-labelledby="home-join-title">
    <div class="mx-auto max-w-container px-4 py-14 md:px-8 md:py-20">
      <h2 id="home-join-title" class="sr-only">{{ t("home.join.heading") }}</h2>
      <div data-reveal="stagger" class="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <!-- Each CTA is a self-contained brand card: the first is always dark teal,
             the second a soft teal tint that follows light/dark mode (ember only
             on the feature dots). Content is
             start-aligned so it reads naturally right→left in Arabic and left→right
             in English via logical utilities — no hardcoded sides. -->
        <article
          v-for="cta in ctas"
          :key="cta.key"
          class="flex flex-col gap-6 rounded-3xl p-6 md:p-10"
          :class="cta.card"
        >
          <!-- Heading block -->
          <div class="flex flex-col items-start gap-3 text-start">
            <p class="text-meta font-semibold" :class="cta.eyebrow">{{ cta.label }}</p>
            <h3 class="text-2xl font-bold leading-snug sm:text-[28px]" :class="cta.heading">
              {{ cta.title }}
            </h3>
            <p class="text-ui leading-relaxed" :class="cta.body">{{ cta.description }}</p>
          </div>

          <!-- Feature list — dot sits at the start (right in RTL, left in LTR). -->
          <ul class="flex flex-col items-start gap-3.5">
            <li
              v-for="(feature, i) in cta.features"
              :key="i"
              class="flex items-center gap-2.5 text-ui"
              :class="cta.feature"
            >
              <span class="size-2 shrink-0 rounded-full" :class="cta.dot" aria-hidden="true" />
              {{ rt(feature) }}
            </li>
          </ul>

          <!-- CTA button — hugs its content, aligned to the start of the card. -->
          <NuxtLink
            :to="cta.to"
            class="mt-auto inline-flex items-center justify-center self-start rounded-xl px-7 py-3.5 text-base font-bold shadow-card transition duration-300 ease-state focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            :class="cta.button"
          >
            {{ cta.cta }}
          </NuxtLink>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { t, tm, rt } = useI18n();
const localePath = useLocalePath();

// Live cards from GET /api/v1/tours/home (`join`), falling back to localized
// copy. The per-type visual theme stays in code (literal class strings so
// Tailwind's JIT keeps them): the company card is a fixed dark brand card; the
// guide card is light mint, flipping to a dark teal-tinted surface in dark mode.
const { data: home } = useToursHome();

const THEME = {
  company: {
    card: "bg-primary-darkest",
    eyebrow: "text-primary-light",
    heading: "text-white",
    body: "text-white/75",
    feature: "text-white",
    dot: "bg-primary-light",
    // Dark-teal surface: bright teal button with darkest-teal ink (5.1:1).
    button: "bg-primary text-primary-darkest hover:bg-primary-light focus-visible:ring-primary-light",
  },
  guide: {
    card: "bg-primary/10",
    eyebrow: "text-primary-deep",
    heading: "text-fg",
    body: "text-fg-muted",
    feature: "text-fg",
    // Ember stays a spark (the dots); the action is teal like every action.
    dot: "bg-accent",
    button: "bg-primary-fill text-white hover:bg-primary-fill-hover focus-visible:ring-primary-fill",
  },
} as const;

type JoinKey = keyof typeof THEME;

const localized = (key: JoinKey) => ({
  key,
  label: t(`home.join.${key}.label`),
  title: t(`home.join.${key}.title`),
  description: t(`home.join.${key}.desc`),
  features: tm(`home.join.${key}.features`) as string[],
  cta: t(`home.join.${key}.cta`),
  to: localePath(`/register?as=${key}`),
  ...THEME[key],
});

const ctas = computed(() => {
  const api = home.value?.join;
  if (api?.length) {
    return api
      .filter((c): c is typeof c & { type: JoinKey } => c.type in THEME)
      .map((c) => {
        const base = localized(c.type);
        return {
          ...base,
          label: c.eyebrow || base.label,
          title: c.title || base.title,
          description: c.subtitle || base.description,
          features: c.benefits?.length ? c.benefits : base.features,
          cta: c.button || base.cta,
          // `registration` is the API path the flow starts from, not a page
          // route — keep the localized frontend route (`/register?as=…`).
          to: base.to,
        };
      });
  }
  return [localized("company"), localized("guide")];
});
</script>
