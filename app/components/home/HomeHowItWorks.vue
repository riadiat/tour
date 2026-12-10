<template>
  <section class="bg-primary/5 py-14 md:py-20" aria-labelledby="home-how-title">
    <div class="mx-auto flex max-w-container flex-col gap-9 px-4 md:px-8">
      <!-- Header: title + subtitle on the start side (right in RTL). -->
      <div data-reveal="self" class="flex flex-col gap-1.5 text-start">
        <h2
          id="home-how-title"
          class="text-2xl font-bold text-fg sm:text-3xl md:text-[2.125rem]"
        >
          {{ heading }}
        </h2>
        <p class="text-sm text-fg-muted sm:text-base md:text-lg">
          {{ subheading }}
        </p>
      </div>

      <!-- Steps: one column on mobile, three from md up. Cards flow naturally in
           the document direction, so step 1 sits on the start side (right in
           RTL) — no manual reversing. -->
      <ol data-reveal="stagger" class="grid grid-cols-1 gap-6 md:grid-cols-3">
        <li
          v-for="step in steps"
          :key="step.n"
          class="flex flex-col items-start gap-3 rounded-panel border border-primary/15 bg-surface p-7 text-start"
        >
          <span
            class="inline-flex items-center justify-center rounded-[14px] bg-primary-fill px-4 py-1.5 text-xl font-bold text-white"
            aria-hidden="true"
          >
            {{ step.n }}
          </span>
          <h3 class="text-lg font-bold text-fg sm:text-xl md:text-[1.375rem]">
            {{ step.title }}
          </h3>
          <p class="text-base leading-[1.7] text-fg-muted">
            {{ step.desc }}
          </p>
        </li>
      </ol>

      <!-- CTAs: primary first (start/right in RTL), outline after. Stacks on
           small screens, inline from sm up. -->
      <div data-reveal="self" class="flex flex-col gap-4 sm:flex-row sm:items-center">
        <NuxtLink
          :to="localePath('/plan')"
          class="inline-flex items-center justify-center rounded-xl bg-primary-fill px-7 py-3.5 font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {{ t("home.how.cta_plan") }}
        </NuxtLink>
        <NuxtLink
          :to="localePath('/request')"
          class="inline-flex items-center justify-center rounded-xl border border-primary px-7 py-3.5 font-bold text-primary-deep transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          {{ t("home.how.cta_quote") }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();

// Live content from GET /api/v1/tours/home (`how_it_works`), falling back to
// the localized copy when the endpoint is unavailable.
const { data: home } = useToursHome();

const how = computed(() => home.value?.how_it_works);
const heading = computed(() => how.value?.title || t("home.how.title"));
const subheading = computed(() => how.value?.subtitle || t("home.how.subtitle"));

// Three booking steps; numbers are fixed in code. Step 1 flows first so it
// lands on the start side (right in RTL) just like the Figma design.
const STEP_KEYS = ["choose", "book", "go"] as const;

const steps = computed(() => {
  const apiSteps = how.value?.steps;
  if (apiSteps?.length) {
    return apiSteps.map((s, i) => ({
      n: i + 1,
      title: s.title,
      desc: s.desc ?? s.description ?? "",
    }));
  }
  return STEP_KEYS.map((key, i) => ({
    n: i + 1,
    title: t(`home.how.steps.${key}.title`),
    desc: t(`home.how.steps.${key}.desc`),
  }));
});
</script>
