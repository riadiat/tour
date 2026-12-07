<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <!-- Title leads on the start edge, the update link trails on the end. -->
    <header class="flex items-center justify-between gap-3">
      <h2 class="text-lg font-bold text-fg">{{ t("guide.account.licence.title") }}</h2>
      <!-- Licence renewal has no endpoint yet (backend §6). -->
      <button
        type="button"
        disabled
        :title="t('guide.modes.soon')"
        class="text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {{ t("guide.account.licence.update") }}
      </button>
    </header>

    <p
      v-if="!documents.length"
      class="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-fg-muted"
    >
      {{ t("guide.account.licence.empty") }}
    </p>

    <div
      v-for="(doc, i) in documents"
      :key="i"
      class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border px-4 py-3"
    >
      <div class="flex min-w-0 items-center gap-2.5">
        <div class="min-w-0">
          <p class="text-sm font-bold text-fg">{{ doc.title }}</p>
          <p v-if="doc.meta" class="text-xs text-fg-muted">{{ doc.meta }}</p>
        </div>
        <CompanyStatusBadge v-if="doc.statusLabel" :tone="guideDocTone(doc.status)" :label="doc.statusLabel" />
      </div>

      <!-- An expiring / expired document asks for a new upload; otherwise view it. -->
      <CompanyButton
        v-if="doc.status === 'expiring' || doc.status === 'expired'"
        variant="outline"
        disabled
        :title="t('guide.modes.soon')"
      >
        {{ t("guide.account.licence.upload") }}
      </CompanyButton>
      <a
        v-else-if="doc.url"
        :href="doc.url"
        target="_blank"
        rel="noopener"
        class="text-sm font-semibold text-primary transition hover:text-primary-deep"
      >
        {{ t("guide.account.licence.view") }}
      </a>
    </div>

    <p class="rounded-[10px] bg-info/10 px-3.5 py-2.5 text-[13px] text-info">
      ℹ️ {{ t("guide.account.licence.note") }}
    </p>
  </section>
</template>

<script setup lang="ts">
import { guideDocTone, type GuideDocument } from "~/composables/useGuideAccount";

defineProps<{ documents: GuideDocument[] }>();

const { t } = useI18n();
</script>
