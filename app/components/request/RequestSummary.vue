<template>
  <div class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 sm:p-6">
    <h2 class="text-lg font-bold text-fg sm:text-xl">{{ t("request.summary.title") }}</h2>

    <!-- Request echo: label leads (start/right), value trails (end/left). -->
    <dl class="mt-5 flex flex-col gap-3 text-sm">
      <div
        v-for="row in summaryRows"
        :key="row.key"
        class="flex items-start justify-between gap-4"
      >
        <dt class="shrink-0 text-fg-muted">{{ row.label }}</dt>
        <dd class="text-end font-semibold text-fg">{{ row.value }}</dd>
      </div>
    </dl>

    <hr class="my-5 border-border" />

    <!-- Reassurance checklist: check leads each line on the start edge. -->
    <ul class="flex flex-col gap-2.5 rounded-surface bg-primary/5 p-4">
      <li
        v-for="(benefit, i) in benefits"
        :key="i"
        class="flex items-start gap-2 text-sm text-fg"
      >
        <AppIcon :path="mdiCheck" :size="16" class="mt-0.5 shrink-0 text-primary-deep" />
        <span>{{ benefit }}</span>
      </li>
    </ul>

    <!-- Backend message with no field to sit under (or a network failure). -->
    <p
      v-if="status.formError"
      class="mt-5 rounded-surface bg-danger/10 px-4 py-3 text-sm font-semibold text-danger-deep"
      role="alert"
    >
      {{ status.formError }}
    </p>

    <!-- Disabled while sending, so the request can't go out twice. Guests are
         sent to sign in first (the form is kept). -->
    <button
      type="button"
      :disabled="status.sending"
      :aria-busy="status.sending || undefined"
      class="mt-5 flex w-full items-center justify-center gap-2 rounded-control bg-primary-fill py-3.5 text-base font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-wait disabled:opacity-70"
      @click="submit"
    >
      <AppSpinner v-if="status.sending" />
      {{
        status.sending
          ? t("request.summary.sending")
          : isAuthenticated
            ? t("request.summary.cta")
            : t("request.summary.cta_login")
      }}
    </button>

    <p class="mt-3 text-center text-xs leading-relaxed text-fg-muted">
      {{ t("request.summary.note") }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

const { t } = useI18n();
const { summaryRows, benefits, status, submit } = useTripRequest();
const { isAuthenticated } = useAuth();
</script>
