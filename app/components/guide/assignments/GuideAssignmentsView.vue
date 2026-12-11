<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('guide.assignments.page_title')" :subtitle="t('guide.assignments.page_subtitle')" />

    <!-- Loading (first load only) -->
    <div v-if="pending && !loaded" class="flex flex-col gap-4" aria-busy="true" :aria-label="t('guide.loading')">
      <div class="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <div v-for="n in 4" :key="n" class="h-[90px] animate-pulse rounded-card bg-surface-muted" />
      </div>
      <div v-for="n in 3" :key="n" class="h-28 animate-pulse rounded-card bg-surface-muted" />
    </div>

    <!-- Error: nothing is shown in place of the real list. -->
    <div
      v-else-if="error && !loaded"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.assignments.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <template v-else>
      <CompanyStatGrid :stats="kpis" />

      <!-- Status tabs lead on the start (right); search trails on the end (left). -->
      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <CompanyChipTabs v-model="tab" :options="tabs" shape="rounded" />
        <label class="relative block w-full md:w-[280px]">
          <span class="sr-only">{{ t("guide.assignments.search") }}</span>
          <AppIcon
            :path="mdiMagnify"
            :size="18"
            class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-fg-muted"
          />
          <input
            v-model="query"
            type="search"
            :placeholder="t('guide.assignments.search')"
            class="h-11 w-full rounded-tile border border-border bg-surface pe-3.5 ps-10 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
          />
        </label>
      </div>

      <div v-if="visible.length" class="flex flex-col gap-4">
        <GuideAssignmentCard
          v-for="item in visible"
          :key="item.id"
          :item="item"
          @details="openDetails(item)"
          @accept="ask(item, 'accept')"
          @decline="ask(item, 'decline')"
        />
      </div>
      <p v-else class="rounded-card border border-dashed border-border bg-surface px-6 py-12 text-center text-fg-muted">
        {{ query ? t("guide.assignments.no_match") : t(`guide.assignments.empty_${tab}`) }}
      </p>
    </template>

    <!-- Details -->
    <AppDialog :open="!!details" :title="t('guide.assignments.details_title')" @close="details = null">
      <GuideAssignmentDetails v-if="details" :item="details" />
      <template v-if="details?.status === 'new'" #footer>
        <CompanyButton @click="ask(details, 'accept')">{{ t("guide.assignments.accept") }}</CompanyButton>
        <CompanyButton variant="outline" class="!font-semibold" @click="ask(details, 'decline')">
          {{ t("guide.decline") }}
        </CompanyButton>
      </template>
    </AppDialog>

    <!-- Accept / decline confirmation -->
    <AppDialog
      :open="!!confirm"
      size="sm"
      :title="confirm ? t(`guide.assignments.confirm.${confirm.action}_title`) : ''"
      @close="closeConfirm"
    >
      <div v-if="confirm" class="flex flex-col gap-3 text-sm leading-relaxed text-fg-muted">
        <p>
          {{ t(`guide.assignments.confirm.${confirm.action}_body`, { title: confirm.item.title, company: confirm.item.company || "—" }) }}
        </p>
        <p v-if="confirm.action === 'accept' && confirm.item.when" class="font-semibold text-fg">{{ confirm.item.when }}</p>
        <p v-if="confirmError" class="rounded-surface bg-danger/10 px-3 py-2 font-semibold text-danger-deep" role="alert">
          {{ confirmError }}
        </p>
      </div>
      <template #footer>
        <CompanyButton
          :variant="confirm?.action === 'decline' ? 'danger' : 'primary'"
          :disabled="busy"
          @click="submit"
        >
          {{ busy ? t("guide.loading") : t(`guide.assignments.confirm.${confirm?.action ?? "accept"}_cta`) }}
        </CompanyButton>
        <CompanyButton variant="outline" class="!font-semibold" :disabled="busy" @click="closeConfirm">
          {{ t("guide.assignments.confirm.cancel") }}
        </CompanyButton>
      </template>
    </AppDialog>

    <!-- Result announcement -->
    <p v-if="notice" class="sr-only" role="status">{{ notice }}</p>
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0 translate-y-2"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="notice"
        class="fixed inset-x-0 bottom-6 z-[70] mx-auto w-fit max-w-[90vw] rounded-full bg-primary-darkest px-5 py-2.5 text-center text-sm font-bold text-white shadow-dropdown"
        aria-hidden="true"
      >
        {{ notice }}
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
// Guide assignment requests: KPIs, status tabs + search, the request list, and
// the details / accept / decline dialogs. `?id=` deep-links to a request's details.
import { mdiMagnify } from "@mdi/js";
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { CompanyStat } from "~/types/company";
import type { AssignmentStatus, GuideAssignmentItem } from "~/composables/useGuideAssignments";

type Action = "accept" | "decline";

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { items, stats, loaded, pending, error, refresh, respond } = useGuideAssignments();

/* ---------------------------------------------------------------- KPIs */
const kpis = computed<CompanyStat[]>(() => {
  const s = stats.value;
  const list: CompanyStat[] = [
    { key: "new", label: t("guide.assignments.kpi.new"), value: String(s.newCount), tone: "accent" },
    { key: "upcoming", label: t("guide.assignments.kpi.upcoming"), value: String(s.upcomingAccepted) },
  ];
  if (s.acceptanceRate != null) list.push({ key: "rate", label: t("guide.assignments.kpi.rate"), value: `${s.acceptanceRate}%` });
  if (s.avgResponseHours != null)
    list.push({ key: "avg", label: t("guide.assignments.kpi.avg_response"), value: plural(t, "guide.assignments.hours", Math.round(s.avgResponseHours)) });
  return list;
});

/* ---------------------------------------------------------------- Filters */
const tab = ref<AssignmentStatus>("new");
const query = ref("");

const tabs = computed<ChipTab<AssignmentStatus>[]>(() => [
  { value: "new", label: t("guide.assignments.tab.new"), badge: stats.value.newCount || undefined },
  { value: "accepted", label: t("guide.assignments.tab.accepted") },
  { value: "past", label: t("guide.assignments.tab.past") },
  { value: "declined", label: t("guide.assignments.tab.declined") },
]);

const visible = computed(() => {
  const q = query.value.trim().toLowerCase();
  return items.value.filter(
    (i) => i.status === tab.value && (!q || `${i.company} ${i.title} ${i.bookingCode}`.toLowerCase().includes(q))
  );
});

/* ---------------------------------------------------------------- Details (?id= deep link) */
const details = ref<GuideAssignmentItem | null>(null);

function openDetails(item: GuideAssignmentItem) {
  details.value = item;
}

watch(details, (item) => {
  const id = item?.id;
  if (id === route.query.id) return;
  router.replace({ query: { ...route.query, id: id || undefined } });
});

watch(
  [items, () => route.query.id],
  ([list, id]) => {
    if (!id || details.value?.id === id) return;
    const found = list.find((i) => i.id === id);
    if (found) {
      details.value = found;
      tab.value = found.status;
    }
  },
  { immediate: true }
);

/* ---------------------------------------------------------------- Accept / decline */
const confirm = ref<{ item: GuideAssignmentItem; action: Action } | null>(null);
const confirmError = ref("");
const busy = ref(false);
const notice = ref("");
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

function ask(item: GuideAssignmentItem, action: Action) {
  details.value = null;
  confirmError.value = "";
  confirm.value = { item, action };
}

function closeConfirm() {
  if (busy.value) return;
  confirm.value = null;
}

async function submit() {
  if (!confirm.value || busy.value) return;
  const { item, action } = confirm.value;
  busy.value = true;
  confirmError.value = "";
  try {
    await respond(item.id, action);
    busy.value = false;
    confirm.value = null;
    flash(t(`guide.assignments.confirm.${action}_done`));
  } catch (e) {
    const message = (e as { data?: { message?: string } })?.data?.message;
    confirmError.value = message || t("guide.errors.generic");
    busy.value = false;
  }
}

function flash(text: string) {
  notice.value = text;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (notice.value = ""), 3500);
}

onBeforeUnmount(() => clearTimeout(noticeTimer));
</script>
