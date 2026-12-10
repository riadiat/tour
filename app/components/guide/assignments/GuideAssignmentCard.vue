<template>
  <article
    class="flex flex-col gap-5 rounded-card border border-border bg-surface p-5 lg:flex-row lg:items-center lg:justify-between"
  >
    <!-- Company initial + tour info lead on the start (right) edge. -->
    <div class="flex min-w-0 items-start gap-3.5">
      <span class="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-lg font-bold text-primary-deep">
        <NuxtImg v-if="item.companyLogo" :src="item.companyLogo" :alt="item.company" width="48" height="48" format="webp" loading="lazy" class="size-full object-cover" />
        <template v-else>{{ initial }}</template>
      </span>

      <div class="flex min-w-0 flex-col gap-0.5">
        <p v-if="item.company" class="text-meta font-semibold text-fg-muted">{{ item.company }}</p>
        <h3 class="text-base font-bold text-fg">{{ item.title }}</h3>
        <div class="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-meta text-fg">
          <span v-if="item.group" class="inline-flex items-center gap-1.5">
            <AppIcon :path="mdiAccountGroupOutline" :size="15" class="shrink-0 text-fg-subtle" />
            {{ item.group }}
          </span>
          <span v-if="item.when" class="inline-flex items-center gap-1.5">
            <AppIcon :path="mdiCalendarBlankOutline" :size="15" class="shrink-0 text-fg-subtle" />
            {{ item.when }}
          </span>
        </div>
      </div>
    </div>

    <!-- Actions, then the fee column, trail on the end (left) edge. -->
    <div class="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:gap-8 lg:shrink-0">
      <div class="flex flex-wrap items-center gap-2">
        <template v-if="item.status === 'new'">
          <CompanyButton variant="outline" class="!font-semibold" @click="emit('decline')">
            {{ t("guide.decline") }}
          </CompanyButton>
          <CompanyButton variant="outline" class="!font-semibold" @click="emit('details')">
            {{ t("guide.assignments.view_details") }}
          </CompanyButton>
          <CompanyButton @click="emit('accept')">
            {{ t("guide.assignments.accept") }}
          </CompanyButton>
        </template>
        <template v-else>
          <CompanyStatusBadge :label="statusLabel" :tone="statusTone" />
          <CompanyButton variant="outline" class="!font-semibold" @click="emit('details')">
            {{ t("guide.assignments.view_details") }}
          </CompanyButton>
        </template>
      </div>

      <div v-if="item.fee != null || item.deadline" class="flex flex-col items-start gap-0.5">
        <template v-if="item.fee != null">
          <p class="text-xs text-fg-muted">{{ t("guide.assignments.your_fee") }}</p>
          <p class="text-xl font-bold text-fg">{{ sar(item.fee) }}</p>
        </template>
        <span
          v-if="item.deadline"
          class="rounded-surface px-2 py-0.5 text-xs font-bold"
          :class="URGENCY[item.urgency]"
        >
          {{ item.deadline }}
        </span>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
// One assignment request row. New requests offer accept / details / decline;
// answered ones show their state and a details link.
import { mdiAccountGroupOutline, mdiCalendarBlankOutline } from "@mdi/js";
import { assignmentStatusTone, type GuideAssignmentItem, type AssignmentUrgency } from "~/composables/useGuideAssignments";

const props = defineProps<{ item: GuideAssignmentItem }>();
const emit = defineEmits<{ accept: []; decline: []; details: [] }>();

const { t } = useI18n();
const { sar } = useMoney();

const initial = computed(() => (props.item.company || props.item.title).trim().charAt(0));
const statusLabel = computed(() => props.item.statusLabel || t(`guide.assignments.status.${props.item.status}`));
const statusTone = computed(() => assignmentStatusTone(props.item.status));

const URGENCY: Record<AssignmentUrgency, string> = {
  urgent: "bg-accent/10 text-accent-deep",
  soon: "bg-warning/15 text-accent-deep",
  normal: "bg-surface-muted text-fg-muted",
};
</script>
