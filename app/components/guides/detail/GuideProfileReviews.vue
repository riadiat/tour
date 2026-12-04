<template>
  <section class="rounded-card border border-border bg-surface p-5 text-start shadow-card md:p-6">
    <h2 class="text-xl font-bold text-fg md:text-2xl">
      {{ t("guides.detail.reviews_title", { name: guide.firstName }) }}
    </h2>

    <ul class="mt-5 flex flex-col gap-4">
      <li
        v-for="(review, i) in guide.reviews"
        :key="i"
        class="rounded-card border border-border bg-surface-muted p-4"
      >
        <div class="flex gap-0.5">
          <AppIcon
            v-for="s in 5"
            :key="s"
            :path="s <= review.rating ? mdiStar : mdiStarOutline"
            :size="15"
            class="text-warning"
          />
        </div>
        <p class="mt-2 text-sm leading-relaxed text-fg">{{ review.text }}</p>
        <p class="mt-2 text-xs text-fg-muted">{{ review.name }} · {{ review.date }}</p>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { mdiStar, mdiStarOutline } from "@mdi/js";
import type { GuideProfile } from "~/composables/useGuideProfile";

defineProps<{ guide: GuideProfile }>();

const { t } = useI18n();
</script>
