<template>
  <!-- Empty state: no open custom request (never demo offers). -->
  <section
    v-if="!request"
    class="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-border bg-surface p-5 sm:p-6"
  >
    <p class="text-sm text-fg-muted">{{ t("profile.requests_empty") }}</p>
    <NuxtLink
      :to="localePath('/request')"
      class="shrink-0 rounded-xl border border-accent px-5 py-2.5 text-sm font-bold text-accent transition hover:bg-accent/5"
    >
      {{ t("profile.requests_new") }}
    </NuxtLink>
  </section>

  <section
    v-else
    class="flex flex-col gap-3 rounded-[20px] border border-accent/20 bg-accent/5 p-5 sm:p-6"
  >
    <!-- Request summary on the start (right); compare CTA on the end. -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="text-start">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-lg font-bold text-primary-darkest">
            {{ request.title }}
          </h2>
          <span
            class="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white"
          >
            {{ request.countdown }}
          </span>
        </div>
        <p v-if="request.meta" class="mt-1 text-sm text-fg-muted">{{ request.meta }}</p>
      </div>
    </div>

    <div v-if="request.offers.length" class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div
        v-for="(offer, i) in request.offers"
        :key="i"
        class="flex flex-col items-start gap-1 rounded-[14px] border border-border bg-surface p-4 text-start"
      >
        <p class="text-sm font-semibold text-fg">{{ offer.name }}</p>
        <div class="flex items-center gap-2.5">
          <span class="text-base font-bold text-primary-deep">{{ offer.price }}</span>
          <span v-if="offer.rating" class="text-[13px] text-fg-muted">{{ offer.rating }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CustomRequest } from "~/composables/useProfile";

defineProps<{ request: CustomRequest | null }>();

const { t } = useI18n();
const localePath = useLocalePath();
</script>
