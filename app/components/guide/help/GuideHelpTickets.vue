<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("guide.help.tickets.title") }}</h2>

    <div v-if="loading" class="flex flex-col gap-3" aria-busy="true">
      <div v-for="i in 2" :key="i" class="h-[72px] animate-pulse rounded-xl bg-surface-muted" />
    </div>

    <p v-else-if="error" class="text-meta text-fg-muted" role="alert">{{ t("guide.help.tickets.load_error") }}</p>

    <p v-else-if="!items.length" class="text-meta text-fg-muted">{{ t("guide.help.tickets.empty") }}</p>

    <ul v-else class="flex flex-col gap-3">
      <li v-for="ticket in items" :key="ticket.id">
        <button
          type="button"
          class="flex w-full flex-col gap-1.5 rounded-xl border border-border px-3.5 py-2.5 text-start transition hover:border-primary focus-visible:outline-none focus-visible:shadow-focus-teal"
          @click="emit('open', ticket.id)"
        >
          <span class="text-sm font-semibold text-fg">{{ ticket.subject }}</span>
          <!-- Status on the start edge, date on the end. -->
          <span class="flex w-full items-center justify-between gap-3">
            <CompanyStatusBadge :label="ticket.statusLabel" :tone="ticketTone(ticket.status)" />
            <span v-if="ticket.date" class="text-xs text-fg-muted">{{ ticket.date }}</span>
          </span>
        </button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { ticketTone } from "~/composables/useHelpCenter";
import type { HelpTicket } from "~/composables/useHelpCenter";

defineProps<{ items: HelpTicket[]; loading?: boolean; error?: boolean }>();
const emit = defineEmits<{ open: [id: string] }>();

const { t } = useI18n();
</script>
