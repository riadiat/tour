<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("guide.account.licence.title") }}</h2>

    <!-- Renewal reminder: within 60 days of the licence's expiry, or once past it. -->
    <div
      v-if="warning"
      class="flex flex-wrap items-center justify-between gap-2 rounded-tile border px-3.5 py-2.5 text-meta"
      :class="warning.expired ? 'border-danger/40 bg-danger/10 text-danger-deep' : 'border-warning/40 bg-warning/10 text-warning-deep'"
      role="alert"
    >
      <span class="font-semibold">⚠️ {{ warning.text }}</span>
      <NuxtLink v-if="helpPath && renewalUnavailable" :to="helpPath" class="font-bold underline underline-offset-2">
        {{ t("guide.account.licence.warn_cta") }}
      </NuxtLink>
    </div>

    <!-- Renewal request + its review state (GET/POST tours/guide/license). -->
    <LicenseRenewal scope="guide" />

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

      <!-- An expiring / expired certificate asks for a new upload (no endpoint yet);
           the licence itself is renewed above. -->
      <CompanyButton
        v-if="i > 0 && (doc.status === 'expiring' || doc.status === 'expired')"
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
        class="text-sm font-semibold text-primary-deep transition hover:text-primary-deep"
      >
        {{ t("guide.account.licence.view") }}
      </a>
    </div>

    <p class="rounded-tile bg-info/10 px-3.5 py-2.5 text-meta text-info-deep">
      ℹ️ {{ t("guide.account.licence.note") }}
    </p>
  </section>
</template>

<script setup lang="ts">
import { guideDocTone, LICENCE_WARN_DAYS, type GuideDocument } from "~/composables/useGuideAccount";

const props = defineProps<{ documents: GuideDocument[]; helpPath?: string }>();

const { t } = useI18n();
// Until the renewal endpoint is live, the banner still points to support.
const { unavailable: renewalUnavailable } = useProviderLicense("guide");

/** The first document (the licence) drives the banner. */
const warning = computed(() => {
  const doc = props.documents[0];
  const n = doc?.daysLeft;
  if (n == null || n > LICENCE_WARN_DAYS) return null;
  if (n < 0) return { expired: true, text: t("guide.account.licence.warn_expired") };
  if (n === 0) return { expired: false, text: t("guide.account.licence.warn_today") };
  return { expired: false, text: plural(t, "guide.account.licence.warn_days", n, { date: doc!.expires }) };
});
</script>
