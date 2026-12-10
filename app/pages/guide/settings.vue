<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('guide.settings.title')" :subtitle="t('guide.settings.subtitle')">
      <template #actions>
        <CompanyButton :disabled="!canSave" @click="onSave">
          {{ saving ? t("guide.settings.saving") : t("guide.settings.save") }}
        </CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyChipTabs :model-value="tab" :options="tabs" shape="rounded" @update:model-value="goTo" />

    <p
      v-if="saveMessage"
      class="rounded-tile border px-4 py-3 text-sm"
      :class="saveOk ? 'border-success/40 bg-success/10 text-success-deep' : 'border-danger/40 bg-danger/10 text-danger-deep'"
      :role="saveOk ? 'status' : 'alert'"
    >
      {{ saveMessage }}
    </p>

    <div
      v-if="pending && !loaded"
      class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]"
      aria-busy="true"
      :aria-label="t('guide.loading')"
    >
      <div class="h-[880px] animate-pulse rounded-card bg-surface-muted" />
      <div class="flex flex-col gap-5">
        <div class="h-[450px] animate-pulse rounded-card bg-surface-muted" />
        <div class="h-60 animate-pulse rounded-card bg-surface-muted" />
      </div>
    </div>

    <div
      v-else-if="error && !loaded"
      class="flex flex-col items-center gap-4 rounded-card border border-border bg-surface px-6 py-14 text-center"
      role="alert"
    >
      <p class="text-lg text-fg-muted">{{ t("guide.settings.load_error") }}</p>
      <CompanyButton variant="dark" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <!-- Notifications lead on the start edge; the side cards trail. -->
    <div v-else class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <GuideSettingsNotifications
        id="notifications"
        v-model="form.notifications"
        :female="female"
        :disabled="saving"
      />

      <div class="flex flex-col gap-5">
        <GuideSettingsSecurity id="security" />
        <GuideSettingsRegion id="region" :disabled="saving" @error="onRegionError" />
        <GuideSettingsBank id="bank" />
        <GuideSettingsAccount id="account" v-model:pause-requests="pauseRequests" :disabled="saving" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ChipTab } from "~/components/company/CompanyChipTabs.vue";
import type { GuideSettings } from "~/composables/useGuideSettings";

definePageMeta({ layout: "guide", middleware: "auth", role: "guide" });

type Tab = "notifications" | "security" | "region" | "bank" | "account";

const { t } = useI18n();
const { dashboard } = useGuideDashboard();
const { settings, pending, loaded, error, refresh, saving, save } = useGuideSettings();

const female = computed(() => dashboard.value.user.female);

// Local, editable copy; refilled whenever the API answers (and after a save).
const form = ref<GuideSettings>(structuredClone(toRaw(settings.value)));
watch(settings, (s) => (form.value = structuredClone(toRaw(s))));

const canSave = computed(() => loaded.value && !saving.value);

/** "Pause requests" is the inverse of the API's `is_available`. */
const pauseRequests = computed({
  get: () => !form.value.isAvailable,
  set: (v: boolean) => (form.value.isAvailable = !v),
});

const tab = ref<Tab>("notifications");
const tabs = computed<ChipTab<Tab>[]>(() =>
  (["notifications", "security", "region", "bank", "account"] as const).map((value) => ({
    value,
    label: t(`guide.settings.tabs.${value}`),
  }))
);

/** Tabs jump to their card. */
function goTo(value: Tab) {
  tab.value = value;
  document.getElementById(value)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const saveMessage = ref("");
const saveOk = ref(false);

async function onSave() {
  if (!canSave.value) return;
  saveMessage.value = "";
  try {
    await save(form.value);
    saveOk.value = true;
    saveMessage.value = t("guide.settings.saved");
  } catch (e) {
    saveOk.value = false;
    saveMessage.value = parseAuthError(e).message || t("guide.settings.save_error");
  }
}

function onRegionError(message: string) {
  saveOk.value = false;
  saveMessage.value = message;
}

useSeoMeta({ title: () => t("guide.settings.title") });
</script>
