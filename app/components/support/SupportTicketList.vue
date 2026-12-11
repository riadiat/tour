<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <div class="flex items-center justify-between gap-3">
      <h2 class="flex items-center gap-2 text-lg font-bold text-fg">
        {{ t("support.tickets.title") }}
        <span
          v-if="unread"
          class="inline-flex min-w-6 items-center justify-center rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white"
          :aria-label="t('support.tickets.unread', { n: unread })"
          :title="t('support.tickets.unread', { n: unread })"
        >
          {{ unread }}
        </span>
      </h2>
      <CompanyButton size="sm" variant="ghost" :icon="mdiPlus" @click="emit('new')">
        {{ t("support.tickets.new") }}
      </CompanyButton>
    </div>

    <!-- Status tabs, counted over all the account's tickets (meta.counts). -->
    <div class="flex flex-wrap gap-1.5" role="group" :aria-label="t('support.tickets.filter_label')">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        type="button"
        :aria-pressed="filter === tab.value"
        class="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:shadow-focus-teal"
        :class="filter === tab.value ? 'border-primary bg-primary/10 text-primary-deep' : 'border-border text-fg-muted hover:border-primary'"
        @click="emit('update:filter', tab.value)"
      >
        {{ tab.label }}
        <span v-if="tab.count != null" class="tabular-nums opacity-80">({{ tab.count }})</span>
      </button>
    </div>

    <label class="block">
      <span class="sr-only">{{ t("support.tickets.search_label") }}</span>
      <input
        v-model="query"
        type="search"
        :placeholder="t('support.tickets.search')"
        class="w-full rounded-tile border border-border bg-surface px-3.5 py-2 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
      />
    </label>

    <div v-if="loading && !items.length" class="flex flex-col gap-3" aria-busy="true" :aria-label="t('guide.loading')">
      <div v-for="i in 2" :key="i" class="h-[84px] animate-pulse rounded-xl bg-surface-muted" />
    </div>

    <div v-else-if="error && !items.length" class="flex flex-col items-start gap-2" role="alert">
      <p class="text-meta text-fg-muted">{{ t("support.tickets.load_error") }}</p>
      <CompanyButton size="sm" variant="outline" @click="emit('retry')">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <p v-else-if="!items.length" class="text-meta text-fg-muted">
      {{ filter === "all" && !search ? t("support.tickets.empty") : t("support.tickets.empty_filtered") }}
    </p>

    <ul v-else class="flex flex-col gap-3" :aria-busy="loading || undefined">
      <li v-for="ticket in items" :key="ticket.id">
        <button
          type="button"
          class="flex w-full flex-col gap-1.5 rounded-xl border px-3.5 py-2.5 text-start transition hover:border-primary focus-visible:outline-none focus-visible:shadow-focus-teal"
          :class="ticket.unread ? 'border-accent/50 bg-accent/5' : 'border-border'"
          @click="emit('open', ticket.id)"
        >
          <!-- Number on the start edge, unread dot on the end. -->
          <span class="flex w-full items-center justify-between gap-2">
            <span class="text-xs font-semibold text-fg-muted" dir="ltr">{{ ticket.number }}</span>
            <span
              v-if="ticket.unread"
              class="inline-flex items-center gap-1 text-xs font-semibold text-accent-deep"
            >
              <span class="size-2 rounded-full bg-accent" aria-hidden="true" />
              {{ t("support.tickets.new_reply", { n: ticket.unread }) }}
            </span>
          </span>
          <span class="line-clamp-2 text-sm font-semibold text-fg" dir="auto">{{ ticket.subject }}</span>
          <span v-if="ticket.category" class="text-xs text-fg-muted">{{ ticket.category }}</span>
          <span class="flex w-full items-center justify-between gap-3">
            <CompanyStatusBadge :label="ticket.statusLabel" :tone="ticketTone(ticket.status)" />
            <span v-if="ticket.date" class="text-xs text-fg-muted">{{ ticket.date }}</span>
          </span>
        </button>
      </li>
    </ul>

    <nav v-if="lastPage > 1" class="flex items-center justify-between gap-3" :aria-label="t('support.tickets.pages')">
      <CompanyButton size="sm" variant="outline" :disabled="page <= 1 || loading" @click="emit('update:page', page - 1)">
        {{ t("support.tickets.prev") }}
      </CompanyButton>
      <span class="text-xs text-fg-muted tabular-nums">{{ t("support.tickets.page_of", { page, total: lastPage }) }}</span>
      <CompanyButton size="sm" variant="outline" :disabled="page >= lastPage || loading" @click="emit('update:page', page + 1)">
        {{ t("support.tickets.next") }}
      </CompanyButton>
    </nav>
  </section>
</template>

<script setup lang="ts">
import { mdiPlus } from "@mdi/js";
import { TICKET_STATUSES, ticketTone } from "~/composables/useSupport";
import type { HelpTicket, TicketCounts, TicketFilter } from "~/composables/useSupport";

const props = defineProps<{
  items: HelpTicket[];
  counts: TicketCounts | null;
  filter: TicketFilter;
  search: string;
  page: number;
  lastPage: number;
  loading?: boolean;
  error?: boolean;
  unread?: number;
}>();
const emit = defineEmits<{
  open: [id: string];
  new: [];
  retry: [];
  "update:filter": [value: TicketFilter];
  "update:search": [value: string];
  "update:page": [value: number];
}>();

const { t } = useI18n();

const tabs = computed(() => {
  const c = props.counts;
  const all = c ? TICKET_STATUSES.reduce((n, s) => n + c[s], 0) : null;
  return [
    { value: "all" as const, label: t("support.status.all"), count: all },
    ...TICKET_STATUSES.map((s) => ({ value: s, label: t(`support.status.${s}`), count: c ? c[s] : null })),
  ];
});

// Search by number (T-2026-0004, #4, 4) or text; sent after a short pause.
const query = ref(props.search);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(query, (q) => {
  clearTimeout(timer);
  timer = setTimeout(() => emit("update:search", q.trim()), 350);
});
watch(
  () => props.search,
  (s) => {
    if (s !== query.value.trim()) query.value = s;
  }
);
onBeforeUnmount(() => clearTimeout(timer));
</script>
