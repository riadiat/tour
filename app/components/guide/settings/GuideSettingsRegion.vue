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

/**
 * Interface language. It switches the route at once and is stored on the
 * account (`locale` in `tours/guide/settings`), which the guide layout applies
 * on the next sign-in / full load. The API has a single `locale`, so there is
 * no separate "messages language" control writing the same field.
 */
const props = defineProps<{ disabled?: boolean }>();
const emit = defineEmits<{ error: [message: string] }>();

const LANGS = [
  { value: "ar", label: "العربية" },
  { value: "en", label: "English" },
];

const { t, locale } = useI18n();
const switchLocalePath = useSwitchLocalePath();
const { saveLocale } = useGuideSettings();

function setLanguage(code: string) {
  if (code !== "ar" && code !== "en") return;
  // Not awaited: the UI switches immediately.
  saveLocale(code).catch((e) => emit("error", parseAuthError(e).message || t("guide.settings.save_error")));
  navigateTo(switchLocalePath(code));
}

const rows = computed(() => [
  {
    key: "language",
    label: t("guide.settings.region.language"),
    value: locale.value,
    options: LANGS,
    disabled: !!props.disabled,
    set: setLanguage,
  },
]);
</script>
