<template>
  <aside
    class="relative isolate flex shrink-0 flex-col items-center overflow-hidden bg-primary/10 px-6 py-8 lg:items-end lg:justify-center lg:px-14 lg:py-16"
  >
    <!-- Soft brand blobs -->
    <img
      src="/brand/blob-1.svg"
      alt=""
      aria-hidden="true"
      class="pointer-events-none absolute -z-10 hidden w-[520px] max-w-none opacity-80 lg:block"
      :style="{ insetInlineStart: '-180px', bottom: '-200px' }"
    />
    <img
      src="/brand/blob-2.svg"
      alt=""
      aria-hidden="true"
      class="pointer-events-none absolute -z-10 hidden w-[560px] max-w-none opacity-70 lg:block"
      :style="{ insetInlineEnd: '-220px', top: '-220px' }"
    />
    <!-- Scattered decorative specks -->
    <div class="pointer-events-none absolute inset-0 -z-10 hidden lg:block" aria-hidden="true">
      <span
        v-for="(d, i) in specks"
        :key="i"
        class="absolute rounded-full bg-primary"
        :style="{ top: d.top, insetInlineStart: d.start, width: d.s, height: d.s, opacity: d.o }"
      />
    </div>

    <div class="relative z-10 flex w-full max-w-[420px] flex-col items-center gap-6 lg:items-start lg:gap-[72px]">
      <img
        src="/brand/logo.svg"
        :alt="t('brand')"
        class="h-14 w-auto lg:h-[88px]"
        width="301"
        height="156"
      />

      <!-- Headline + benefits only on desktop (the mobile band stays slim) -->
      <div class="hidden w-full flex-col items-start gap-2 text-start lg:flex">
        <h2 class="text-[28px] font-bold leading-tight text-primary-deep xl:text-[32px]">
          {{ t(`auth.brand.${variant}.title`) }}
        </h2>
        <p class="max-w-[320px] text-lg leading-8 text-ink-muted">
          {{ t(`auth.brand.${variant}.subtitle`) }}
        </p>
      </div>

      <ul
        class="hidden w-full flex-col items-start gap-2.5 rounded-2xl bg-white/95 px-5 py-4 text-start text-sm font-semibold text-primary-darkest shadow-sm lg:flex"
      >
        <li v-for="(b, i) in benefits" :key="i" class="flex items-center gap-2">
          <span v-if="hasGlyph(b)" class="shrink-0 text-base leading-none">{{ glyph(b) }}</span>
          <AppIcon v-else :path="mdiCheck" :size="16" class="shrink-0 text-primary-deep" />
          <span>{{ cleanBenefit(b) }}</span>
        </li>
      </ul>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

const props = defineProps<{
  /** Picks the title/subtitle/benefits group under auth.brand.* */
  variant: "login" | "select" | "visitor" | "guide" | "company";
}>();

const { t, tm, rt } = useI18n();

// i18n array messages → plain strings.
const benefits = computed(() =>
  (tm(`auth.brand.${props.variant}.benefits`) as unknown[]).map((m) => rt(m as never))
);

// Benefit lines may lead with an emoji glyph (e.g. ⏱) instead of the default
// check — keep the glyph, otherwise render a teal check icon.
function hasGlyph(b: string) {
  return /^\s*[^\p{L}\p{N}\s]/u.test(b) && !/^\s*[A-Za-z؀-ۿ]/.test(b);
}
function glyph(b: string) {
  return b.trim().slice(0, 2).trim();
}
function cleanBenefit(b: string) {
  return hasGlyph(b) ? b.replace(/^\s*\S+\s*/, "") : b;
}

// A fixed, pseudo-random scatter — stable across SSR/CSR (no Math.random).
const specks = [
  { top: "14%", start: "58%", s: "8px", o: 0.5 },
  { top: "22%", start: "80%", s: "5px", o: 0.4 },
  { top: "40%", start: "12%", s: "6px", o: 0.45 },
  { top: "55%", start: "70%", s: "10px", o: 0.35 },
  { top: "64%", start: "30%", s: "7px", o: 0.5 },
  { top: "76%", start: "85%", s: "5px", o: 0.4 },
  { top: "82%", start: "18%", s: "9px", o: 0.4 },
  { top: "34%", start: "90%", s: "6px", o: 0.45 },
] as const;
</script>
