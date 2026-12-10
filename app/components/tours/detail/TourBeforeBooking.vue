<template>
  <section v-if="hasContent" class="scroll-mt-24">
    <h2 class="text-2xl font-bold text-fg md:text-3xl">
      {{ t("tours.detail.before_title") }}
    </h2>

    <!-- Logistics: stay / transport / meals in one card, split into columns on
         md+ with a logical inline-start divider so it mirrors in RTL. -->
    <div
      v-if="logistics.length"
      class="mt-7 grid grid-cols-1 gap-6 rounded-card border border-border bg-surface p-6"
      :class="['md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3'][logistics.length - 1] + ' md:gap-0'"
    >
      <div
        v-for="(group, i) in logistics"
        :key="group.key"
        class="text-start"
        :class="i > 0 ? 'md:border-s md:border-border md:ps-6' : 'md:pe-6'"
      >
        <p class="flex items-center gap-2 text-lead font-bold text-primary-darkest">
          <AppIcon :path="group.icon" :size="20" class="text-primary-deep" />
          {{ group.title }}
        </p>
        <ul class="mt-1.5 flex flex-col gap-1.5 text-sm text-fg">
          <li v-for="(line, j) in group.lines" :key="j">{{ line }}</li>
        </ul>
      </div>
    </div>

    <!-- Includes / excludes -->
    <div v-if="includes.length || excludes.length" class="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
      <TourInfoList
        :title="t('tours.detail.includes_title')"
        :items="includes"
        icon="check"
        tone="success"
      />
      <TourInfoList
        :title="t('tours.detail.excludes_title')"
        :items="excludes"
        icon="cross"
        tone="danger"
      />
    </div>

    <!-- Optional gifts (rendered by the parent when the tour has any). -->
    <div v-if="$slots.gifts" class="mt-7">
      <slot name="gifts" />
    </div>

    <!-- Meeting point / cancellation policy -->
    <div v-if="meeting.length || cancellation.length" class="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
      <TourInfoList
        :title="t('tours.detail.meeting_title')"
        :items="meeting"
        icon="dot"
        tone="brand"
      >
        <a
          v-if="meetingLink"
          :href="meetingLink"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-deep underline-offset-4 hover:underline"
        >
          <AppIcon :path="mdiMapMarkerOutline" :size="16" />
          {{ t("tours.detail.meeting_map") }}
        </a>
      </TourInfoList>
      <TourInfoList
        :title="t('tours.detail.cancellation_title')"
        :items="cancellation"
        icon="dot"
        tone="warning"
      />
    </div>

    <!-- Requirements (ID, comfortable shoes…) -->
    <TourInfoList
      v-if="requirements.length"
      class="mt-7"
      :title="t('tours.detail.requirements_title')"
      :items="requirements"
      icon="dot"
      tone="brand"
    />
  </section>
</template>

<script setup lang="ts">
import { mdiBedOutline, mdiBusMultiple, mdiMapMarkerOutline, mdiSilverwareForkKnife } from "@mdi/js";

const slots = useSlots();

const props = withDefaults(defineProps<{
  stay: string[];
  transport: string[];
  meals: string[];
  includes: string[];
  excludes: string[];
  meeting: string[];
  meetingLink?: string;
  cancellation: string[];
  requirements?: string[];
}>(), { meetingLink: "", requirements: () => [] });

const { t } = useI18n();

const logistics = computed(() => [
  { key: "stay", icon: mdiBedOutline, title: t("tours.detail.stay_title"), lines: props.stay },
  { key: "transport", icon: mdiBusMultiple, title: t("tours.detail.transport_title"), lines: props.transport },
  { key: "meals", icon: mdiSilverwareForkKnife, title: t("tours.detail.meals_title"), lines: props.meals },
].filter((g) => g.lines.length));

const hasContent = computed(
  () =>
    !!slots.gifts ||
    logistics.value.length > 0 ||
    [props.includes, props.excludes, props.meeting, props.cancellation, props.requirements ?? []].some(
      (l) => l.length
    )
);
</script>
