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
        :class="ok ? 'text-success-deep' : 'text-danger-deep'"
        :role="ok ? 'status' : 'alert'"
      >
        {{ message }}
      </p>
    </form>

    <GuideSettingsRow
      v-if="nafathLinked != null"
      :title="t('guide.settings.security.nafath')"
      :description="t(nafathLinked ? 'guide.settings.security.nafath_desc' : 'guide.settings.security.nafath_desc_off')"
    >
      <span
        class="rounded-lg px-2 py-0.5 text-xs font-bold"
        :class="nafathLinked ? 'bg-success/10 text-success-deep' : 'bg-surface-muted text-fg-muted'"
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

// `nafathLinked`: shown only when known (the settings API doesn't say today).
withDefaults(defineProps<{ nafathLinked?: boolean | null }>(), { nafathLinked: null });

const { t } = useI18n();
const { busy, changePassword } = useChangePassword();

// Same rule as guide sign-up (and the backend): 8+ characters with a digit,
// an uppercase and a lowercase letter. The new password must differ from the current one.
const schema = computed(() =>
  toTypedSchema(
    z
      .object({
        current_password: z.string({ error: t("auth.required") }).min(1, t("auth.required")),
        new_password: z
          .string({ error: t("auth.required") })
          .min(1, t("auth.required"))
          .refine((v) => v.length >= 8 && /\d/.test(v) && /[A-Z]/.test(v) && /[a-z]/.test(v), t("auth.err_password")),
      })
      .refine((v) => !v.new_password || v.new_password !== v.current_password, {
        path: ["new_password"],
        message: t("guide.settings.security.errors.same"),
      })
  )
);

const { handleSubmit, resetForm, setErrors } = useForm({
  validationSchema: schema,
  initialValues: { current_password: "", new_password: "" },
});

const message = ref("");
const ok = ref(false);

/**
 * The backend's field messages arrive half-translated ("old password مطلوب"),
 * so they're mapped to our own wording instead of being shown as-is.
 */
function currentError(raw: string) {
  return /required|مطلوب/i.test(raw) ? t("auth.required") : t("guide.settings.security.errors.current_wrong");
}
function newError(raw: string) {
  if (/required|مطلوب/i.test(raw)) return t("auth.required");
  if (/same|different|مختلف|تختلف|تطابق/i.test(raw)) return t("guide.settings.security.errors.same");
  return t("auth.err_password");
}

const onSubmit = handleSubmit(async (v) => {
  message.value = "";
  try {
    await changePassword(v.current_password, v.new_password);
    ok.value = true;
    message.value = t("guide.settings.security.updated");
    resetForm({ values: { current_password: "", new_password: "" } });
  } catch (error) {
    ok.value = false;
    const { message: serverMessage, fields } = parseAuthError(error);
    const current = fields.old_password || fields.current_password;
    const next = fields.new_password || fields.password || fields.new_password_confirmation;
    if (current || next) {
      setErrors({
        current_password: current ? currentError(current) : undefined,
        new_password: next ? newError(next) : undefined,
      });
    } else if (serverMessage && /old|current|incorrect|wrong|الحالية|غير صحيح/i.test(serverMessage)) {
      // Some backends answer a wrong password with only a message.
      setErrors({ current_password: t("guide.settings.security.errors.current_wrong") });
    } else {
      message.value = t("guide.settings.security.update_error");
    }
  }
});
</script>
