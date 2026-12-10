<template>
  <!-- Reusable promo / call-to-action card: icon badge + heading + copy + CTA on
       one side, a tinted image panel on the other. Direction-agnostic (logical
       utilities only) and theme-safe (semantic tokens + brand accents). -->
  <component
    :is="to ? NuxtLink : 'div'"
    :to="to ? localePath(to) : undefined"
    class="group flex flex-col-reverse overflow-hidden rounded-card border border-border bg-surface shadow-card transition duration-300 ease-state hover:-translate-y-1 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:flex-row"
    :class="styles.ring"
  >
    <!-- Content -->
    <div class="flex flex-1 flex-col items-start gap-4 p-6 text-start md:p-8">
      <span
        class="inline-flex size-14 items-center justify-center rounded-full"
        :class="styles.badge"
      >
        <AppIcon :path="icon" :size="28" />
      </span>

      <h3 class="text-2xl font-bold leading-snug text-fg">{{ title }}</h3>
      <p class="text-fg-muted leading-relaxed">{{ description }}</p>

      <span
        class="mt-auto inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white shadow-card transition group-hover:gap-3"
        :class="styles.button"
      >
        {{ ctaLabel }}
        <AppIcon :path="mdiArrowLeft" :size="18" class="ltr:rotate-180" />
      </span>
    </div>

    <!-- Image panel -->
    <div class="relative h-44 w-full shrink-0 overflow-hidden sm:h-auto sm:w-2/5 lg:w-[42%]">
      <NuxtImg
        :src="image"
        :alt="imageAlt || title"
        width="480"
        height="600"
        format="webp"
        loading="lazy"
        sizes="100vw sm:220px lg:260px"
        class="absolute inset-0 h-full w-full object-cover transition duration-500 ease-state group-hover:scale-105"
      />
      <!-- Brand tint for cohesion (subtle, reads in light & dark) -->
      <div aria-hidden="true" class="absolute inset-0" :class="styles.overlay" />
    </div>
  </component>
</template>

<script setup lang="ts">
import { mdiArrowLeft } from "@mdi/js";
import { NuxtLink } from "#components";

const props = withDefaults(
  defineProps<{
    title: string;
    description: string;
    ctaLabel: string;
    /** MDI path for the badge icon. */
    icon: string;
    image: string;
    imageAlt?: string;
    /** When set, the whole card links here. */
    to?: string;
    /** Brand accent for badge/button/tint. */
    accent?: "primary" | "accent";
  }>(),
  { accent: "primary" }
);

const localePath = useLocalePath();

// All class strings are literal so Tailwind's JIT picks them up.
const styles = computed(() =>
  props.accent === "accent"
    ? {
        badge: "bg-accent/15 text-accent-deep",
        button: "bg-accent-fill hover:brightness-90",
        overlay: "bg-gradient-to-t from-accent/35 via-accent/5 to-transparent",
        ring: "focus-visible:ring-accent",
      }
    : {
        badge: "bg-primary/15 text-primary-deep",
        button: "bg-primary-fill hover:bg-primary-fill-hover",
        overlay: "bg-gradient-to-t from-primary/35 via-primary/5 to-transparent",
        ring: "focus-visible:ring-primary-fill",
      }
);
</script>
