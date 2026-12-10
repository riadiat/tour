<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('guide.help.title')" :subtitle="t(female ? 'guide.help.subtitle_f' : 'guide.help.subtitle_m')" />

    <label class="block">
      <span class="sr-only">{{ t("guide.help.search_label") }}</span>
      <input
        v-model="query"
        type="search"
        :placeholder="t(female ? 'guide.help.search_f' : 'guide.help.search_m')"
        class="w-full rounded-xl border border-border bg-surface px-[18px] py-3.5 text-ui text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
      />
    </label>

    <p
      v-if="ticketSent"
      class="rounded-tile border border-success/40 bg-success/10 px-4 py-3 text-sm text-success-deep"
      role="status"
    >
      {{ t("guide.help.ticket.sent") }}
    </p>

    <GuideHelpCategories v-model="category" :items="categories" />

    <!-- FAQ leads on the start edge; contact and tickets trail. -->
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <GuideHelpFaq :items="filtered" :loading="faqPending && !faqs.length" @ask="openNew" />

      <div class="flex flex-col gap-5">
        <GuideHelpContact @open-ticket="openNew" />
        <GuideHelpTickets
          :items="tickets"
          :loading="ticketsPending && !tickets.length"
          :error="ticketsError"
          @open="threadId = $event"
        />
      </div>
    </div>

    <GuideHelpTicketDialog
      :open="ticketOpen"
      :sending="sending"
      :departments="departments"
      :issue-types="issueTypes"
      :lookups-pending="lookupsPending"
      :submit="openTicket"
      @close="ticketOpen = false"
      @sent="ticketSent = true"
    />
    <GuideHelpTicketThread :ticket-id="threadId" :load="loadTicket" :send="replyTicket" @close="threadId = null" />
  </div>
</template>

<script setup lang="ts">
// The help cards are shared by the guide and company dashboards (useHelpCenter).
definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const { dashboard } = useGuideDashboard();
const female = computed(() => dashboard.value.user.female);
const {
  faqs,
  categories,
  faqPending,
  tickets,
  ticketsPending,
  ticketsError,
  departments,
  issueTypes,
  lookupsPending,
  loadLookups,
  sending,
  openTicket,
  loadTicket,
  replyTicket,
} = useHelpCenter("guide");

const query = ref("");
const category = ref("");
const ticketOpen = ref(false);
const ticketSent = ref(false);
const threadId = ref<string | null>(null);

function openNew() {
  ticketSent.value = false;
  ticketOpen.value = true;
  loadLookups();
}

/** Category narrows the list; the search matches question or answer. */
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return faqs.value.filter(
    (f) =>
      (!category.value || f.category === category.value) &&
      (!q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q))
  );
});

// `?ticket=…` (e.g. the licence renewal link on /guide/account) opens a new ticket.
const route = useRoute();
onMounted(() => {
  if (route.query.ticket) openNew();
});

useSeoMeta({ title: () => t("guide.help.title") });
</script>
