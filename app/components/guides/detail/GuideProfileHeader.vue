<template>
  <header
    class="flex flex-col gap-6 rounded-card border border-border bg-surface p-5 shadow-card md:flex-row md:items-center md:justify-between md:p-6"
  >
    <!-- Identity leads on the start edge (right in RTL): avatar first, then the
         name/headline/badges beside it. -->
    <div class="flex items-center gap-4 text-start">
      <NuxtImg
        v-if="guide.photo"
        :src="guide.photo"
        :alt="guide.name"
        width="88"
        height="88"
        format="webp"
        class="h-20 w-20 shrink-0 rounded-full object-cover md:h-[88px] md:w-[88px]"
      />
      <span
        v-else
        class="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-primary/10 text-2xl font-bold text-primary-deep md:h-[88px] md:w-[88px]"
        aria-hidden="true"
      >
        {{ guide.name.trim().charAt(0) }}
      </span>

      <div class="min-w-0">
        <h1 class="text-xl font-bold text-fg md:text-2xl">{{ guide.name }}</h1>
        <p class="mt-1 text-sm text-fg-muted">{{ guide.headline || t(guideRoleKey(guide as { is_female?: unknown; gender?: unknown })) }}</p>

        <!-- Credential badges — each one only when the API sends it. -->
        <ul class="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <li v-if="guide.experience_label" class="rounded-surface bg-surface-muted px-2.5 py-1 text-fg-muted">
            {{ guide.experience_label }}
          </li>
          <li v-if="guide.rating != null" class="flex items-center gap-1 rounded-surface bg-warning/10 px-2.5 py-1 text-fg">
            <AppIcon :path="mdiStar" :size="14" class="text-warning" />
            <span>{{ Number(guide.rating).toFixed(1) }}</span>
            <span class="text-fg-muted">
              {{ t("guides.detail.reviews_count", { count: guide.reviews_count ?? 0 }, guide.reviews_count ?? 0) }}
            </span>
          </li>
          <li v-if="guide.license" class="flex items-center gap-1 rounded-surface bg-success/10 px-2.5 py-1 text-success-deep">
            <AppIcon :path="mdiCheckDecagram" :size="14" />
            <span>
              {{ t("guides.detail.license", { no: guide.license.number }) }}<template v-if="guide.license.status?.label">
                · {{ guide.license.status.label }}</template>
            </span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Private guiding: jumps to the booking card. Only when the guide offers it. -->
    <div v-if="canBook" class="flex shrink-0 flex-col gap-2.5 md:w-[180px]">
      <a
        href="#guide-booking"
        class="rounded-control bg-primary-fill px-5 py-2.5 text-center text-sm font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        {{ t("guides.detail.book_private") }}
      </a>
    </div>
  </header>
</template>

<script setup lang="ts">
import { mdiStar, mdiCheckDecagram } from "@mdi/js";
import type { ApiGuideProfile } from "~/composables/useGuideProfile";

defineProps<{ guide: ApiGuideProfile; canBook: boolean }>();

const { t } = useI18n();
</script>
