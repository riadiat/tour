<template>
  <GuideSettingsCard :title="t('guide.settings.security.title')">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <AppPasswordField
        name="current_password"
        :label="t('guide.settings.security.current')"
        autocomplete="current-password"
      />
      <AppPasswordField
        name="new_password"
        :label="t('guide.settings.security.new')"
        :placeholder="t('guide.settings.security.new_placeholder')"
        autocomplete="new-password"
      />
      <CompanyButton type="submit" variant="outline" class="w-full" :disabled="busy">
        {{ busy ? t("guide.settings.security.updating") : t("guide.settings.security.update") }}
      </CompanyButton>
      <p
        v-if="message"
        class="text-sm"
        :class="ok ? 'text-success' : 'text-danger'"
        :role="ok ? 'status' : 'alert'"
      >
        {{ message }}
      </p>
    </form>

    <GuideSettingsRow :title="t('guide.settings.security.two_factor')" :description="t('guide.settings.security.two_factor_desc')">
      <AppToggle
        :model-value="twoFactor"
        :aria-label="t('guide.settings.security.two_factor')"
        :disabled="disabled"
        @update:model-value="emit('update:twoFactor', $event)"
      />
    </GuideSettingsRow>

    <GuideSettingsRow
      v-if="nafathLinked != null"
      :title="t('guide.settings.security.nafath')"
      :description="t(nafathLinked ? 'guide.settings.security.nafath_desc' : 'guide.settings.security.nafath_desc_off')"
    >
      <span
        class="rounded-lg px-2 py-0.5 text-xs font-bold"
        :class="nafathLinked ? 'bg-success/10 text-success' : 'bg-surface-muted text-fg-muted'"
      >
        {{ t(nafathLinked ? "guide.settings.security.linked" : "guide.settings.security.not_linked") }}
      </span>
    </GuideSettingsRow>
  </GuideSettingsCard>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

defineProps<{
  twoFactor: boolean;
  nafathLinked: boolean | null;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  "update:twoFactor": [value: boolean];
}>();

const { t } = useI18n();
const { busy, changePassword } = useChangePassword();

const schema = computed(() =>
  toTypedSchema(
    z.object({
      current_password: z.string().min(1, t("guide.settings.security.errors.current")),
      new_password: z.string().min(8, t("guide.settings.security.errors.new")),
    })
  )
);

const { handleSubmit, resetForm, setErrors } = useForm({ validationSchema: schema });

const message = ref("");
const ok = ref(false);

type ApiError = { statusCode?: number; data?: { message?: string; errors?: Record<string, string[]> } };

const onSubmit = handleSubmit(async (v) => {
  message.value = "";
  try {
    await changePassword(v.current_password, v.new_password);
    ok.value = true;
    message.value = t("guide.settings.security.updated");
    resetForm();
  } catch (error) {
    const e = error as ApiError;
    const errors = e.data?.errors ?? {};
    const first = (...keys: string[]) => keys.map((k) => errors[k]?.[0]).find(Boolean);
    const current = first("current_password", "old_password");
    const next = first("new_password", "password");
    ok.value = false;
    if (current || next) setErrors({ current_password: current, new_password: next });
    else message.value = e.data?.message || t("guide.settings.security.update_error");
  }
});
</script>
