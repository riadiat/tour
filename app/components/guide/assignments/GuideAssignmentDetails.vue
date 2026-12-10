<template>
  <div class="flex flex-col gap-5">
    <!-- Company + title lead; the state badge sits under them. -->
    <div class="flex items-start gap-3.5">
      <span class="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-lg font-bold text-primary-deep">
        <NuxtImg v-if="item.companyLogo" :src="item.companyLogo" :alt="item.company" width="48" height="48" format="webp" loading="lazy" class="size-full object-cover" />
        <template v-else>{{ initial }}</template>
      </span>
      <div class="flex min-w-0 flex-col items-start gap-1">
        <p v-if="item.company" class="text-meta font-semibold text-fg-muted">{{ item.company }}</p>
        <h3 class="text-lg font-bold text-fg">{{ item.title }}</h3>
        <CompanyStatusBadge :label="statusLabel" :tone="assignmentStatusTone(item.status)" />
      </div>
    </div>

    <CompanyKeyValueList :rows="rows" class="rounded-card border border-border p-4" />

    <div v-if="item.notes" class="flex flex-col gap-1.5">
      <p class="text-sm font-bold text-fg">{{ t("guide.assignments.notes") }}</p>
      <p class="whitespace-pre-line text-sm leading-relaxed text-fg-muted">{{ item.notes }}</p>
    </div>

    <p
      v-if="item.deadline"
      class="self-start rounded-surface px-2.5 py-1 text-meta font-bold"
      :class="item.urgency === 'normal' ? 'bg-surface-muted text-fg-muted' : 'bg-accent/10 text-accent-deep'"
    >
      {{ item.deadline }}
    </p>
  </div>
</template>

<script setup lang="ts">
// Body of the assignment details dialog: every fact the API sent, nothing invented.
import type { KeyValueRow } from "~/components/company/CompanyKeyValueList.vue";
import { assignmentStatusTone, type GuideAssignmentItem } from "~/composables/useGuideAssignments";

const props = defineProps<{ item: GuideAssignmentItem }>();

const { t } = useI18n();
const { sar } = useMoney();

const initial = computed(() => (props.item.company || props.item.title).trim().charAt(0));
const statusLabel = computed(() => props.item.statusLabel || t(`guide.assignments.status.${props.item.status}`));

const rows = computed<KeyValueRow[]>(() => {
  const i = props.item;
  const list: [string, string][] = [
    [t("guide.assignments.field.date"), i.date],
    [t("guide.assignments.field.time"), i.time],
    [t("guide.assignments.field.city"), i.city],
    [t("guide.assignments.field.meeting_point"), i.meetingPoint],
    [t("guide.assignments.field.travelers"), i.travelers != null ? String(i.travelers) : ""],
    [t("guide.assignments.field.booking"), i.bookingCode],
  ];
  const out: KeyValueRow[] = list.filter(([, v]) => v).map(([label, value]) => ({ label, value }));
  if (i.fee != null) out.push({ label: t("guide.assignments.your_fee"), value: sar(i.fee), total: true });
  return out;
});
</script>
