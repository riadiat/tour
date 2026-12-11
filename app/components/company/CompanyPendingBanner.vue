<template>
  <!-- The application is under review (or was rejected): shown above every
       dashboard screen in place of the old redirect to /profile. -->
  <section
    class="flex flex-wrap items-center justify-between gap-4 rounded-card border p-5"
    :class="rejected ? 'border-danger/30 bg-danger/5' : 'border-primary/20 bg-primary/5'"
    role="status"
  >
    <div class="flex min-w-0 flex-col gap-1">
      <h2 class="text-lg font-bold text-fg">
        {{ t(rejected ? "company.pending.rejected_title" : "company.pending.title") }}
      </h2>
      <p v-if="requestNumber" class="text-sm text-fg-muted">
        {{ t("company.pending.reference") }}
        <span class="font-semibold text-fg" dir="ltr">{{ requestNumber }}</span>
      </p>
      <p v-if="rejected && reason" class="text-sm text-danger-deep">{{ t("company.pending.reason", { reason }) }}</p>
      <p v-else class="text-sm text-fg-muted">
        {{ t(rejected ? "company.pending.rejected_body" : "company.pending.body") }}
      </p>
    </div>
    <CompanyButton :to="registerTo" :variant="rejected ? 'primary' : 'outline'" class="shrink-0">
      {{ t(rejected ? "company.pending.edit" : "company.pending.view_status") }}
    </CompanyButton>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ rejected: boolean; reason?: string; requestNumber?: string }>();

const { t } = useI18n();
const localePath = useLocalePath();
const registerTo = computed(() =>
  localePath(props.rejected ? { path: "/register/company", query: { edit: "1" } } : "/register/company")
);
</script>
