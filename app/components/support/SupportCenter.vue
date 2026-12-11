<template>
  <SupportTicketList
    v-model:filter="support.filter.value"
    v-model:search="support.search.value"
    v-model:page="support.page.value"
    :items="support.tickets.value"
    :counts="support.counts.value"
    :last-page="support.lastPage.value"
    :loading="support.ticketsPending.value"
    :error="support.ticketsError.value"
    :unread="unread"
    @open="openThread"
    @new="openNew()"
    @retry="support.refreshTickets()"
  />

  <SupportTicketDialog
    :open="newOpen"
    :sending="support.sending.value"
    :categories="support.categories.value"
    :categories-pending="support.categoriesPending.value"
    :categories-error="support.categoriesError.value"
    :submit="support.openTicket"
    :load-related="support.loadRelatedItems"
    :preset="preset"
    @close="closeNew"
    @sent="emit('sent')"
    @retry-categories="support.loadCategories(true)"
  />

  <SupportTicketThread
    :ticket-id="threadId"
    :area="area"
    :load="support.loadTicket"
    :reply="support.replyTicket"
    :close="support.closeTicket"
    :reopen="support.reopenTicket"
    :rate="support.rateTicket"
    @close="closeThread"
    @new-ticket="openNew()"
  />
</template>

<script setup lang="ts">
import type { SupportArea } from "~/composables/useSupport";

/**
 * The support desk of a help page: "My tickets" card + new-ticket and
 * conversation dialogs (useSupport). The URL drives the dialogs so they can
 * be linked to:
 *   ?thread=<id>  opens that ticket (notification links)
 *   ?ticket=…     opens a new ticket, preselecting the category it names
 *                 (`licence` → account_licence, or any category key)
 */
defineProps<{ area: SupportArea }>();
const emit = defineEmits<{ sent: [] }>();

const support = useSupport();
const { count: unread } = useSupportUnread();
const route = useRoute();
const router = useRouter();

const newOpen = ref(false);
const threadId = ref<string | null>(null);

/** Category to preselect: a category key, or a known alias from a link. */
const preset = ref("");
const ALIASES: Record<string, string> = { licence: "account_licence", license: "account_licence" };

function openNew(category = "") {
  preset.value = ALIASES[category] ?? category;
  threadId.value = null;
  newOpen.value = true;
  support.loadCategories();
}

function openThread(id: string) {
  threadId.value = id;
}

/** Closing a linked dialog drops its query key, so the same link works again. */
function dropQuery(key: "thread" | "ticket") {
  if (!route.query[key]) return;
  const query = { ...route.query };
  delete query[key];
  router.replace({ query });
}

function closeThread() {
  threadId.value = null;
  dropQuery("thread");
}

function closeNew() {
  newOpen.value = false;
  dropQuery("ticket");
}

// Client only: the dialogs fetch on open.
const fromUrl = (id: unknown) => {
  if (typeof id === "string" && id) openThread(id);
};
const fromTicketQuery = (v: unknown) => {
  if (v) openNew(typeof v === "string" ? v : "");
};
onMounted(() => {
  fromTicketQuery(route.query.ticket);
  fromUrl(route.query.thread);
});
watch(() => route.query.thread, fromUrl);
watch(() => route.query.ticket, fromTicketQuery);

defineExpose({ openNew });
</script>
