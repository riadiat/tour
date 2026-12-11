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
      {{ t("support.new.sent") }}
    </p>

    <GuideHelpCategories v-model="category" :items="categories" />

    <!-- FAQ leads on the start edge; contact and tickets trail. -->
    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <GuideHelpFaq :items="filtered" :loading="faqPending && !faqs.length" @ask="openNew" />

      <div class="flex flex-col gap-5">
        <GuideHelpContact @open-ticket="openNew" />
        <SupportCenter ref="desk" area="guide" @sent="ticketSent = true" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// FAQ (useHelpCenter) + support desk (SupportCenter, tours/support/*), shared
// by the guide and company dashboards.
definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

const { t } = useI18n();
const { dashboard } = useGuideDashboard();
const female = computed(() => dashboard.value.user.female);
const { faqs, categories, faqPending } = useHelpCenter("guide");

const query = ref("");
const category = ref("");
const ticketSent = ref(false);
const desk = ref<{ openNew: () => void } | null>(null);

function openNew() {
  ticketSent.value = false;
  desk.value?.openNew();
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

// `?ticket=…` (e.g. the licence renewal link on /guide/account) opens a new
// ticket and `?thread=<id>` a conversation: SupportCenter reads both.

useSeoMeta({ title: () => t("guide.help.title") });
</script>
