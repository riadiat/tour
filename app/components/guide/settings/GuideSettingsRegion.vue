<template>
  <GuideSettingsCard :title="t('guide.settings.region.title')">
    <!-- Label leads on the start edge, the compact select trails on the end. -->
    <label v-for="row in rows" :key="row.key" class="flex items-center justify-between gap-3">
      <span class="text-sm text-fg">{{ row.label }}</span>
      <span class="relative inline-flex">
        <select
          :value="row.value"
          :disabled="row.disabled"
          class="cursor-pointer appearance-none rounded-lg border border-border bg-surface py-1.5 pe-7 ps-2.5 text-sm font-semibold text-fg outline-none transition focus:border-primary focus:shadow-focus-teal disabled:cursor-not-allowed disabled:opacity-60"
          @change="row.set(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="opt in row.options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
        <AppIcon
          :path="mdiChevronDown"
          :size="16"
          class="pointer-events-none absolute inset-y-0 end-2 my-auto text-fg-muted"
        />
      </span>
    </label>
  </GuideSettingsCard>
</template>

<script setup lang="ts">
import { mdiChevronDown } from "@mdi/js";

const props = defineProps<{ timezone: string; currency: string; disabled?: boolean }>();
const emit = defineEmits<{ "update:timezone": [value: string]; "update:currency": [value: string] }>();

const { t, locale } = useI18n();
const switchLocalePath = useSwitchLocalePath();

// The platform runs in Riyadh time and prices in SAR; the lists grow when the
// API offers more.
const rows = computed(() => [
  {
    key: "language",
    label: t("guide.settings.region.language"),
    value: locale.value,
    options: [
      { value: "ar", label: "العربية" },
      { value: "en", label: "English" },
    ],
    disabled: false,
    set: (code: string) => navigateTo(switchLocalePath(code as "ar" | "en")),
  },
  {
    key: "timezone",
    label: t("guide.settings.region.timezone"),
    value: props.timezone,
    options: [{ value: "Asia/Riyadh", label: t("guide.settings.region.riyadh") }],
    disabled: props.disabled,
    set: (v: string) => emit("update:timezone", v),
  },
  {
    key: "currency",
    label: t("guide.settings.region.currency"),
    value: props.currency,
    options: [{ value: "SAR", label: t("guide.settings.region.sar") }],
    disabled: props.disabled,
    set: (v: string) => emit("update:currency", v),
  },
]);
</script>
