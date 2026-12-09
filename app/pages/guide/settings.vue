<template>
  <div class="flex flex-col gap-5">
    <CompanyPageHeader :title="t('guide.settings.title')" :subtitle="t('guide.settings.subtitle')">
      <template #actions>
        <CompanyButton
          :disabled="!canSave"
          :title="unavailable ? t('guide.settings.save_unavailable') : undefined"
          @click="onSave"
        >
          {{ saving ? t("guide.settings.saving") : t("guide.settings.save") }}
        </CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyChipTabs :model-value="tab" :options="tabs" shape="rounded" @update:model-value="goTo" />

    <p
      v-if="unavailable"
      class="rounded-[10px] border border-border bg-surface px-4 py-3 text-sm text-fg-muted"
      role="status"
    >
      {{ t("guide.settings.save_unavailable") }}
    </p>
    <p
      v-else-if="saveMessage"
      class="rounded-[10px] border px-4 py-3 text-sm"
      :class="saveOk ? 'border-success/40 bg-success/10 text-success' : 'border-danger/40 bg-danger/10 text-danger'"
      :role="saveOk ? 'status' : 'alert'"
    >
      {{ saveMessage }}
    </p>

    <div
      v-if="pending && !loaded && !unavailable"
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

    <!-- Notifications lead on the start edge; the side cards trail. -->
    <div v-else class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <GuideSettingsNotifications
        id="notifications"
        v-model="form.notifications"
        v-model:quiet-hours="form.quietHours"
        :female="female"
        :disabled="saving"
      />

      <div class="flex flex-col gap-5">
        <GuideSettingsSecurity
          id="security"
          v-model:two-factor="form.twoFactor"
          :nafath-linked="form.nafathLinked"
          :disabled="saving"
        />
        <GuideSettingsRegion
          id="region"
          v-model:timezone="form.timezone"
          v-model:currency="form.currency"
          :disabled="saving"
        />
        <GuideSettingsAccount id="account" v-model:pause-requests="form.pauseRequests" :disabled="saving" />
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
const localePath = useLocalePath();
const { dashboard } = useGuideDashboard();
const { settings, pending, loaded, unavailable, saving, save } = useGuideSettings();

const female = computed(() => dashboard.value.user.female);

// Local, editable copy; refilled whenever the API answers (and after a save).
const form = ref<GuideSettings>(structuredClone(toRaw(settings.value)));
watch(settings, (s) => (form.value = structuredClone(toRaw(s))));

const canSave = computed(() => loaded.value && !unavailable.value && !saving.value);

const tab = ref<Tab>("notifications");
const tabs = computed<ChipTab<Tab>[]>(() =>
  (["notifications", "security", "region", "bank", "account"] as const).map((value) => ({
    value,
    label: t(`guide.settings.tabs.${value}`),
  }))
);

/** Tabs jump to their card; the bank account lives on the earnings page. */
function goTo(value: Tab) {
  if (value === "bank") return navigateTo(localePath("/guide/earnings"));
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
    saveMessage.value = (e as { data?: { message?: string } })?.data?.message || t("guide.settings.save_error");
  }
}

useSeoMeta({ title: () => t("guide.settings.title") });
</script>
