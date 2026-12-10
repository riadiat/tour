<template>
  <!--
    Selected styling hangs off `aria-pressed`, not a conditional `class`.
    When SSR and the client disagree on the selection (e.g. the form fills
    after the server rendered), Vue's hydration re-applies dynamic props such
    as aria-pressed but never `class`, so a class-driven chip kept its
    unselected look while aria-pressed said "true". Tying the look to the
    attribute keeps what's seen and what's announced in sync, always.
  -->
  <button
    type="button"
    :aria-pressed="selected"
    class="group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-meta font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill disabled:cursor-not-allowed disabled:opacity-50"
    :class="
      variant === 'solid'
        ? 'border-border bg-surface text-fg hover:border-primary aria-pressed:border-primary-darkest aria-pressed:bg-primary-darkest aria-pressed:text-white'
        : 'border-border bg-surface text-fg hover:border-primary/50 aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary-deep'
    "
  >
    <!-- Check mark so the state doesn't rely on colour alone. Always rendered,
         shown by the same attribute, so it survives a hydration mismatch too. -->
    <AppIcon v-if="check" :path="mdiCheck" :size="14" class="hidden shrink-0 group-aria-pressed:block" />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

// Toggle pill shared by the registration chips (AuthChips) and the
// vee-validate chip fields (CompanyChipField), so both look the same.
withDefaults(
  defineProps<{
    selected: boolean;
    /** `soft`: tinted ✓ chip (taxonomies). `solid`: dark fill (transport / meals). */
    variant?: "soft" | "solid";
    /** Leading ✓ on the selected chip. */
    check?: boolean;
  }>(),
  { variant: "soft", check: true }
);
</script>
