<template>
  <!-- Reusable accommodation card (ported from riadiat WorkspaceCard). Purely
       presentational + direction-agnostic: relies on RTL/LTR document flow and
       logical utilities, never physical left/right. -->
  <article
    class="flex h-full w-full min-w-0 flex-col gap-4 rounded-3xl border border-border bg-surface p-4 shadow-[0_8px_16px_-6px_rgba(0,0,0,0.16)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_-8px_rgba(0,0,0,0.22)]"
  >
    <!-- Gallery -->
    <div class="relative h-52 w-full min-w-0 shrink-0 overflow-hidden rounded-2xl bg-surface-muted">
      <div
        ref="galleryTrack"
        class="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto scroll-smooth"
        @scroll="onScroll"
      >
        <NuxtImg
          v-for="(img, i) in images"
          :key="i"
          :src="img"
          :alt="i === 0 ? title : ''"
          width="380"
          height="208"
          format="webp"
          loading="lazy"
          sizes="90vw sm:340px lg:380px"
          class="h-full w-full min-w-full shrink-0 snap-center object-cover"
        />
      </div>

      <!-- Bottom gradient for control/legibility contrast -->
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 rounded-b-2xl bg-gradient-to-t from-black/60 to-transparent"
      />

      <template v-if="images.length > 1">
        <!-- Arrows (logical start/end sides) -->
        <button
          type="button"
          class="absolute start-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-card transition before:absolute before:-inset-1 before:content-[''] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
          :aria-label="prevLabel"
          @click="step(-1)"
        >
          <AppIcon :path="mdiChevronRight" :size="18" class="ltr:-scale-x-100" />
        </button>
        <button
          type="button"
          class="absolute end-3 top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-card transition before:absolute before:-inset-1 before:content-[''] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
          :aria-label="nextLabel"
          @click="step(1)"
        >
          <AppIcon :path="mdiChevronLeft" :size="18" class="ltr:-scale-x-100" />
        </button>

        <!-- Dots -->
        <div class="absolute inset-x-0 bottom-3 z-10 flex items-center justify-center gap-1.5">
          <span
            v-for="(img, i) in images"
            :key="i"
            class="h-1.5 rounded-full bg-white transition-[width,opacity] motion-reduce:transition-none"
            :class="i === active ? 'w-4 opacity-100' : 'w-1.5 opacity-60'"
          />
        </div>
      </template>
    </div>

    <!-- Body -->
    <div class="flex flex-1 flex-col gap-2 text-start">
      <!-- Badges: status (start/right) + type (end/left) -->
      <div v-if="statusLabel || typeLabel" class="flex items-center justify-between gap-2">
        <span
          v-if="statusLabel"
          class="inline-flex items-center rounded-surface bg-accent/20 px-3 py-1.5 text-xs font-bold text-danger-deep"
        >
          {{ statusLabel }}
        </span>
        <span
          v-if="typeLabel"
          class="inline-flex items-center rounded-surface bg-primary/20 px-3 py-1.5 text-xs font-bold text-primary-deep"
        >
          {{ typeLabel }}
        </span>
      </div>

      <h3 class="break-words text-xl font-bold leading-snug text-fg">{{ title }}</h3>

      <div v-if="location" class="flex items-center gap-1.5 text-xs text-fg-muted">
        <AppIcon :path="mdiMapMarkerOutline" :size="16" class="shrink-0 text-fg-subtle" />
        <span>{{ location }}</span>
      </div>

      <div v-if="schedule" class="flex items-center gap-1.5 text-sm text-fg-muted">
        <AppIcon :path="mdiCalendarBlankOutline" :size="16" class="shrink-0 text-fg-subtle" />
        <span>{{ schedule }}</span>
      </div>

      <!-- Price -->
      <div v-if="price" class="flex items-center gap-1.5">
        <AppIcon :path="mdiCashMultiple" :size="18" class="shrink-0 text-primary-deep" />
        <span class="text-sm font-bold text-danger-deep">{{ priceUnit }}</span>
        <span class="text-base font-bold text-danger-deep" dir="ltr">{{ price }} {{ currency }}</span>
      </div>

      <!-- Amenities -->
      <div v-if="amenities?.length" class="flex flex-wrap gap-2">
        <span
          v-for="amenity in amenities.slice(0, 4)"
          :key="amenity"
          class="inline-flex items-center rounded-surface bg-surface-muted px-3 py-1.5 text-xs text-fg-muted"
        >
          {{ amenity }}
        </span>
      </div>

      <!-- Actions: detail fills (start/right), share fixed (end/left) -->
      <div class="mt-auto flex items-stretch gap-3 pt-1">
        <NuxtLink
          v-if="to"
          :to="to"
          class="flex h-12 flex-1 items-center justify-center rounded-surface bg-primary-fill px-4 font-medium text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          {{ detailLabel }}
        </NuxtLink>
        <button
          v-else
          type="button"
          class="flex h-12 flex-1 items-center justify-center rounded-surface bg-primary-fill px-4 font-medium text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          @click="emit('view')"
        >
          {{ detailLabel }}
        </button>

        <button
          type="button"
          class="flex h-12 w-14 shrink-0 items-center justify-center rounded-surface bg-primary/10 text-primary-deep transition hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
          :aria-label="shareLabel"
          @click="emit('share')"
        >
          <AppIcon :path="mdiShareVariantOutline" :size="20" />
        </button>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import {
  mdiChevronLeft,
  mdiChevronRight,
  mdiMapMarkerOutline,
  mdiCalendarBlankOutline,
  mdiCashMultiple,
  mdiShareVariantOutline,
} from "@mdi/js";

const props = withDefaults(
  defineProps<{
    /** One or more cover images. >1 enables the in-card gallery. */
    images: string[];
    title: string;
    location?: string;
    schedule?: string;
    /** Numeric price shown in the price row, e.g. "500". */
    price?: string;
    /** Price unit label, e.g. "لليلة" (per night). */
    priceUnit?: string;
    currency?: string;
    /** Teal badge — the place kind, e.g. "مكان إقامة". */
    typeLabel?: string;
    /** Orange badge — availability, e.g. "متاح للطلب". */
    statusLabel?: string;
    amenities?: string[];
    /** When set, the detail button becomes a link to this route. */
    to?: string;
    detailLabel?: string;
    shareLabel?: string;
    prevLabel?: string;
    nextLabel?: string;
  }>(),
  {
    currency: "﷼",
    detailLabel: "عرض التفاصيل",
    shareLabel: "مشاركة",
    prevLabel: "السابق",
    nextLabel: "التالي",
  }
);

const emit = defineEmits<{ view: []; share: [] }>();

// ── Minimal gallery (scroll-snap driven; no external dependency) ──────────────
const galleryTrack = ref<HTMLElement | null>(null);
const active = ref(0);

function onScroll() {
  const el = galleryTrack.value;
  if (!el || !el.clientWidth) return;
  // scrollLeft is negative in RTL browsers — abs() normalizes the page index.
  active.value = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
}

// dir = 1 → next image, -1 → previous. Physical scroll flips under RTL.
function step(dir: 1 | -1) {
  const el = galleryTrack.value;
  if (!el) return;
  const rtl = getComputedStyle(el).direction === "rtl";
  const target = Math.min(
    Math.max(active.value + dir, 0),
    props.images.length - 1
  );
  el.scrollTo({ left: (rtl ? -1 : 1) * target * el.clientWidth, behavior: "smooth" });
}
</script>

<style scoped>
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
</style>
