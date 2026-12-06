<template>
  <div class="rounded-card border border-border bg-surface p-5 md:p-6">
    <!-- Segmented tabs. These jump to the matching section on the page; the
         active pill tracks the last-clicked tab. In RTL the first tab sits on
         the right automatically (document flow). -->
    <div class="flex rounded-control bg-surface-muted p-1" role="tablist">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="active === tab.id"
        class="flex-1 rounded-[6px] px-3 py-2 text-sm font-semibold transition"
        :class="
          active === tab.id
            ? 'bg-surface text-fg shadow-card'
            : 'text-fg-muted hover:text-fg'
        "
        @click="select(tab)"
      >
        {{ t(`tours.detail.tab_${tab.id}`) }}
      </button>
    </div>

    <!-- Overview body -->
    <div class="mt-6">
      <h2 class="text-xl font-bold text-fg md:text-2xl">
        {{ t("tours.detail.about_title") }}
      </h2>
      <p v-if="about" class="mt-3 leading-relaxed text-fg-muted">{{ about }}</p>

      <!-- "Why choose this trip" — brand-tinted callout with check bullets. -->
      <div v-if="highlights.length" class="mt-5 rounded-card border border-primary/20 bg-primary/5 p-5">
        <h3 class="text-base font-bold text-fg">{{ t("tours.detail.why_title") }}</h3>
        <ul class="mt-3 flex flex-col gap-2.5">
          <li
            v-for="(item, i) in highlights"
            :key="i"
            class="flex items-start gap-2 text-sm text-fg"
          >
            <AppIcon :path="mdiCheck" :size="18" class="mt-0.5 shrink-0 text-primary" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

defineProps<{ about: string; highlights: string[] }>();

const { t } = useI18n();

// Each tab points at a section anchor rendered by <TourDetailView>.
const tabs = [
  { id: "overview", target: "tour-overview" },
  { id: "details", target: "tour-places" },
  { id: "reviews", target: "tour-reviews" },
] as const;

const active = ref<(typeof tabs)[number]["id"]>("overview");

function select(tab: (typeof tabs)[number]) {
  active.value = tab.id;
  document
    .getElementById(tab.target)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}
</script>
