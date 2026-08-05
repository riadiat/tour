<template>
  <section class="relative overflow-hidden bg-gradient-to-b from-primary/5 to-bg" aria-label="join">
    <!-- Soft decorative brand glows — purely aesthetic, hidden on small screens. -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-0 hidden lg:block"
    >
      <div class="absolute -start-24 top-0 size-72 rounded-full bg-primary/10 blur-3xl" />
      <div class="absolute -end-24 bottom-0 size-72 rounded-full bg-accent/10 blur-3xl" />
    </div>

    <div class="relative mx-auto max-w-container px-4 py-14 md:px-8 md:py-20">
      <div class="grid gap-6 lg:grid-cols-2">
        <PromoCard
          v-for="cta in ctas"
          :key="cta.key"
          :title="cta.title"
          :description="cta.description"
          :cta-label="cta.cta"
          :icon="cta.icon"
          :image="cta.image"
          :image-alt="cta.title"
          :accent="cta.accent"
          :to="cta.to"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiDomain, mdiAccountTieOutline } from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();

// Two registration CTAs — a trips company (warm accent) and a tour guide (teal).
const ctas = computed(() => [
  {
    key: "company",
    title: t("home.join.company.title"),
    description: t("home.join.company.desc"),
    cta: t("home.join.company.cta"),
    icon: mdiDomain,
    image: "/images/join/company.png",
    accent: "accent" as const,
    to: localePath("/register?as=company"),
  },
  {
    key: "guide",
    title: t("home.join.guide.title"),
    description: t("home.join.guide.desc"),
    cta: t("home.join.guide.cta"),
    icon: mdiAccountTieOutline,
    image: "/images/join/guide.png",
    accent: "primary" as const,
    to: localePath("/register?as=guide"),
  },
]);
</script>
