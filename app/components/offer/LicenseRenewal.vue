<template>
  <div class="flex flex-col gap-3">
    <!-- The latest renewal request: under review, or rejected with the admin's reason. -->
    <div
      v-if="renewal && renewal.state !== 'approved'"
      class="flex flex-col gap-1 rounded-tile border px-3.5 py-2.5 text-meta"
      :class="renewal.state === 'rejected' ? 'border-danger/40 bg-danger/10 text-danger-deep' : 'border-info/40 bg-info/10 text-info-deep'"
      :role="renewal.state === 'rejected' ? 'alert' : 'status'"
    >
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-bold">{{ t("license.renewal_title") }}</span>
        <CompanyStatusBadge v-if="renewal.label" :label="renewal.label" :tone="renewal.tone" />
      </div>
      <span>
        <template v-if="renewal.number">{{ t("license.number", { n: renewal.number }) }}</template>
        <template v-if="renewal.expiresAt"> · {{ t("license.until", { date: renewal.expiresAt }) }}</template>
      </span>
      <span v-if="renewal.state === 'pending'">{{ t("license.pending_note") }}</span>
      <span v-else-if="renewal.state === 'rejected'">
        {{ renewal.rejectionReason ? t("license.rejected_reason", { reason: renewal.rejectionReason }) : t("license.rejected_note") }}
      </span>
    </div>

    <p v-if="done" class="rounded-tile border border-success/40 bg-success/10 px-3.5 py-2.5 text-meta text-success-deep" role="status">
      {{ t("license.sent") }}
    </p>

    <div v-if="!unavailable" class="flex">
      <CompanyButton
        :variant="urgent ? 'primary' : 'outline'"
        :disabled="pending || !canSubmit"
        :title="!canSubmit ? t('license.pending_note') : undefined"
        @click="openDialog"
      >
        {{ t(renewal?.state === "rejected" ? "license.resubmit" : "license.renew") }}
      </CompanyButton>
    </div>

    <AppDialog :open="open" :title="t('license.dialog_title')" size="sm" @close="open = false">
      <form :id="formId" class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
        <p class="text-sm text-fg-muted">{{ t("license.dialog_note") }}</p>
        <AppTextField name="license_number" :label="t('license.f.number')" autocomplete="off" dir="ltr" />
        <AppTextField name="expires_at" type="date" :label="t('license.f.expires_at')" :min="minDate" />
        <div class="flex flex-col gap-1.5">
          <span class="text-sm font-semibold text-fg">{{ t("license.f.file") }}</span>
          <AuthFileUpload v-model="file" :accept="LICENSE_FILE_ACCEPT" :formats="t('license.f.file_formats')" />
          <p v-if="fileError" class="text-xs text-danger-deep" role="alert">{{ fileError }}</p>
        </div>
        <p v-if="formError" class="rounded-tile border border-danger/40 bg-danger/10 px-3.5 py-2.5 text-meta text-danger-deep" role="alert">
          {{ formError }}
        </p>
      </form>
      <template #footer>
        <CompanyButton type="submit" :form="formId" :disabled="submitting">
          {{ submitting ? t("license.sending") : t("license.send") }}
        </CompanyButton>
        <CompanyButton variant="ghost" @click="open = false">{{ t("license.cancel") }}</CompanyButton>
      </template>
    </AppDialog>
  </div>
</template>

<script setup lang="ts">
// Licence renewal (offer cycle 2026-12-10 §6), shared by the guide's account
// page and the company's settings. The current licence stays in force until
// the admin approves the new one.
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { LICENSE_FILE_ACCEPT, LICENSE_FILE_MAX, type LicenseScope } from "~/composables/useProviderLicense";

const props = defineProps<{ scope: LicenseScope }>();
const emit = defineEmits<{ submitted: [] }>();

const { t } = useI18n();
const { license, renewal, canSubmit, submit, submitting, pending, unavailable } = useProviderLicense(props.scope);

const formId = useId();
const open = ref(false);
const done = ref(false);
const file = ref<File | null>(null);
const fileError = ref("");
const formError = ref("");

/** Tomorrow in Riyadh time: a renewal must outlive today. */
const minDate = computed(() => {
  const d = new Date(Date.now() + 24 * 3600 * 1000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(d);
});

/** Expiring within 60 days, or expired: the button leads. */
const urgent = computed(() => license.value?.state === "expiring" || license.value?.state === "expired");

const schema = computed(() =>
  toTypedSchema(
    z.object({
      license_number: z.string().trim().min(1, t("license.errors.number")).max(50, t("license.errors.number")),
      expires_at: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, t("license.errors.expires_at"))
        .refine((v) => v >= minDate.value, t("license.errors.expires_at")),
    })
  )
);

const { handleSubmit, resetForm, setFieldError } = useForm({
  validationSchema: schema,
  initialValues: { license_number: "", expires_at: "" },
});

function openDialog() {
  resetForm({ values: { license_number: license.value?.number ?? "", expires_at: "" } });
  file.value = null;
  fileError.value = "";
  formError.value = "";
  done.value = false;
  open.value = true;
}

watch(file, () => (fileError.value = ""));

function checkFile(): boolean {
  const f = file.value;
  if (!f) fileError.value = t("license.errors.file_required");
  else if (f.size > LICENSE_FILE_MAX) fileError.value = t("license.errors.file_size");
  else if (!/\.(pdf|jpe?g|png)$/i.test(f.name)) fileError.value = t("license.errors.file_type");
  else return true;
  return false;
}

const onSubmit = handleSubmit(
  async (v) => {
    formError.value = "";
    if (!checkFile()) return;
    try {
      await submit({ license_number: v.license_number, expires_at: v.expires_at, file: file.value! });
      open.value = false;
      done.value = true;
      emit("submitted");
    } catch (e) {
      const { status, reason, fields } = parseAuthError(e);
      if (status === 409 || reason === "renewal_pending") {
        formError.value = t("license.errors.renewal_pending");
        return;
      }
      if (status === 422) {
        let shown = 0;
        if (fields.license_number) (setFieldError("license_number", t("license.errors.number")), shown++);
        if (fields.expires_at) (setFieldError("expires_at", t("license.errors.expires_at")), shown++);
        if (fields.file) ((fileError.value = t("license.errors.file_type")), shown++);
        if (shown) return;
      }
      formError.value = t("license.errors.generic");
    }
  },
  () => checkFile()
);
</script>
