<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('company.help.title')" :subtitle="t('company.help.subtitle')" />

    <label class="block">
      <span class="sr-only">{{ t("guide.help.search_label") }}</span>
      <input
        v-model="query"
        type="search"
        :placeholder="t('company.help.search')"
        class="w-full rounded-[12px] border border-border bg-surface px-[18px] py-3.5 text-[15px] text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
      />
    </label>

    <CompanyHelpCategories v-model="category" :counts="counts" />

    <!-- FAQ leads on the start edge; contact and tickets trail. -->
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <GuideHelpFaq :items="filtered" :loading="faqPending && !faqs.length" @ask="ticketOpen = true" />

      <div class="flex flex-col gap-5">
        <GuideHelpContact @open-ticket="ticketOpen = true" />
        <GuideHelpTickets :items="tickets" :loading="ticketsPending" :unavailable="ticketsUnavailable" />
      </div>
    </div>

    <GuideHelpTicketDialog
      :open="ticketOpen"
      :sending="sending"
      :fallback="ticketsUnavailable"
      :submit="openTicket"
      @close="ticketOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import type { CompanyHelpCategory } from "~/composables/useCompanyHelp";

// The FAQ / contact / tickets cards are shared with the guide's help page.
definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t } = useI18n();
const { faqs, faqPending, tickets, ticketsPending, ticketsUnavailable, sending, openTicket } = useCompanyHelp();

const query = ref("");
const category = ref<CompanyHelpCategory | "">("");
const ticketOpen = ref(false);

const counts = computed(() => {
  const c: Partial<Record<CompanyHelpCategory, number>> = {};
  for (const f of faqs.value) if (f.category) c[f.category] = (c[f.category] ?? 0) + 1;
  return c;
});

/** Category narrows the list; the search matches question or answer. The
 *  shared FAQ card only needs id / question / answer. */
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return faqs.value
    .filter(
      (f) =>
        (!category.value || f.category === category.value) &&
        (!q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q))
    )
    .map((f) => ({ ...f, category: "" as const }));
});

useSeoMeta({ title: () => t("company.help.title") });
</script>
