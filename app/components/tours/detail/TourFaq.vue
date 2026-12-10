<template>
  <section class="scroll-mt-24">
    <h2 class="text-2xl font-bold text-fg md:text-3xl">
      {{ t("tours.detail.faq_title") }}
    </h2>

    <ul class="mt-5 flex flex-col gap-3">
      <li
        v-for="(item, i) in faqs"
        :key="i"
        class="overflow-hidden rounded-card border border-border bg-surface"
      >
        <!-- Question on the start edge, toggle icon on the end edge. -->
        <button
          type="button"
          class="flex w-full items-center justify-between gap-3 px-[22px] py-4 text-start"
          :aria-expanded="open === i"
          @click="open = open === i ? -1 : i"
        >
          <span class="text-sm font-semibold text-fg md:text-base">{{ item.q }}</span>
          <AppIcon
            :path="open === i ? mdiMinus : mdiPlus"
            :size="20"
            class="shrink-0 text-primary-deep"
          />
        </button>
        <p v-show="open === i" class="px-[22px] pb-4 text-sm leading-relaxed text-fg-muted">
          {{ item.a }}
        </p>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { mdiPlus, mdiMinus } from "@mdi/js";
import type { TourFaq } from "~/composables/useTourDetail";

defineProps<{ faqs: TourFaq[] }>();

const { t } = useI18n();

// All questions start collapsed; -1 means none open.
const open = ref(-1);
</script>
