<template>
  <div class="rounded-card border border-border bg-surface p-5 md:p-6">
    <!-- Segmented tabs. These jump to the matching section on the page; the
         active pill tracks the last-clicked tab. In RTL the first tab sits on
         the right automatically (document flow). -->
    <div class="flex rounded-[14px] bg-surface-muted p-1" role="tablist">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="active === tab.id"
        class="flex-1 rounded-[14px] px-3 py-2 text-sm transition"
        :class="
          active === tab.id
            ? 'bg-surface text-fg shadow-card'
            : 'text-fg hover:bg-surface/60'
        "
        @click="select(tab)"
      >
        {{ t(`tours.detail.tab_${tab.id}`) }}
      </button>
    </div>

    <!-- Overview body -->
    <div class="mt-8">
      <h2 class="text-xl font-bold text-fg md:text-2xl">
        {{ t("tours.detail.about_title") }}
      </h2>
      <p v-if="about" class="mt-4 text-base leading-relaxed text-fg md:text-lg md:leading-[1.65]">{{ about }}</p>

      <!-- "Why choose this trip" — brand-tinted callout with check bullets. -->
      <div v-if="highlights.length" class="mt-4 rounded-card border border-primary/40 bg-primary/5 p-6">
        <h3 class="text-lg font-bold text-primary-darkest">{{ t("tours.detail.why_title") }}</h3>
        <ul class="mt-3 flex flex-col gap-2">
          <li
            v-for="(item, i) in highlights"
            :key="i"
            class="flex items-start gap-2 text-base text-primary-deep"
          >
            <AppIcon :path="mdiCheck" :size="20" class="mt-0.5 shrink-0 text-primary-deep" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>

      <!-- Program: timed lines ("17:30 بيت نصيف") as a simple timeline. The
           time (first token) is pulled out so it can sit in its own column. -->
      <div v-if="program.length" class="mt-5">
        <h3 class="text-base font-bold text-fg">{{ t("tours.detail.program_title") }}</h3>
        <ol class="mt-3 flex flex-col">
          <li
            v-for="(line, i) in programRows"
            :key="i"
            class="relative flex gap-3 pb-4 text-sm last:pb-0"
          >
            <span
              v-if="i < programRows.length - 1"
              aria-hidden="true"
              class="absolute start-[5px] top-3 h-full w-px bg-border"
            />
            <span class="relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-primary bg-surface" />
            <span v-if="line.time" dir="ltr" class="w-12 shrink-0 font-bold text-fg">{{ line.time }}</span>
            <span class="text-fg-muted">{{ line.text }}</span>
          </li>
        </ol>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

const props = withDefaults(
  defineProps<{ about: string; highlights: string[]; program?: string[] }>(),
  { program: () => [] }
);

// "17:30 بيت نصيف" → { time: "17:30", text: "بيت نصيف" }; lines without a
// leading time render as plain text.
const programRows = computed(() =>
  props.program.map((line) => {
    const m = line.match(/^(\d{1,2}[:.]\d{2})\s+(.*)$/);
    return m ? { time: m[1], text: m[2] } : { time: "", text: line };
  })
);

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
