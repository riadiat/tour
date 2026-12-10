<template>
  <AppDialog :open="open" :title="t('guide.help.ticket.title')" @close="close">
    <form :id="formId" class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <p v-if="!lookupsPending && !departments.length" class="text-meta text-danger-deep" role="alert">
        {{ t("guide.help.ticket.lookups_error") }}
      </p>
      <AppSelect
        name="department"
        :items="departments"
        item-title="label"
        item-value="value"
        :label="t('guide.help.ticket.department')"
        :placeholder="lookupsPending ? t('guide.loading') : t('guide.help.ticket.department_ph')"
      />
      <AppSelect
        name="issue_type"
        :items="types"
        item-title="label"
        item-value="value"
        :label="t('guide.help.ticket.issue_type')"
        :placeholder="lookupsPending ? t('guide.loading') : t('guide.help.ticket.issue_type_ph')"
      />
      <AppTextArea name="body" :label="t('guide.help.ticket.message')" :rows="5" />
      <GuideHelpFiles v-model="files" :max="MAX_TICKET_FILES" :disabled="sending" />
      <p v-if="message" class="text-sm text-danger-deep" role="alert">
        {{ message }}
      </p>
    </form>

    <template #footer>
      <CompanyButton type="submit" :form="formId" :disabled="sending">
        {{ sending ? t("guide.help.ticket.sending") : t("guide.help.ticket.send") }}
      </CompanyButton>
      <CompanyButton variant="outline" @click="close">{{ t("guide.help.ticket.cancel") }}</CompanyButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { MAX_TICKET_FILES, type SupportOption } from "~/composables/useHelpCenter";

const props = defineProps<{
  open: boolean;
  sending?: boolean;
  departments: SupportOption[];
  issueTypes: SupportOption[];
  lookupsPending?: boolean;
  submit: (p: { departmentId: string; issueTypeId: string; body: string; files: File[] }) => Promise<void>;
}>();
// `sent` fires after a successful submit; the dialog then resets and closes,
// and the page shows the confirmation (the tickets list is already refreshed).
const emit = defineEmits<{ close: []; sent: [] }>();

const { t } = useI18n();
const formId = useId();

const schema = computed(() =>
  toTypedSchema(
    z.object({
      department: z.string({ error: t("guide.help.ticket.errors.department") }).min(1, t("guide.help.ticket.errors.department")),
      issue_type: z.string({ error: t("guide.help.ticket.errors.issue_type") }).min(1, t("guide.help.ticket.errors.issue_type")),
      body: z
        .string({ error: t("guide.help.ticket.errors.message") })
        .trim()
        .min(3, t("guide.help.ticket.errors.message"))
        .max(5000, t("guide.help.ticket.errors.too_long")),
    })
  )
);

const { handleSubmit, resetForm, values, setFieldValue, setErrors } = useForm({ validationSchema: schema });
const files = ref<File[]>([]);

/** Issue types of the chosen department (all of them when they aren't tied to one). */
const types = computed(() => {
  const dep = values.department ? String(values.department) : "";
  const tied = props.issueTypes.some((o) => o.departmentId);
  return tied && dep ? props.issueTypes.filter((o) => !o.departmentId || o.departmentId === dep) : props.issueTypes;
});
watch(types, (list) => {
  if (values.issue_type && !list.some((o) => o.value === String(values.issue_type))) setFieldValue("issue_type", "");
});

const message = ref("");

const onSubmit = handleSubmit(async (v) => {
  message.value = "";
  try {
    await props.submit({ departmentId: String(v.department), issueTypeId: String(v.issue_type), body: v.body, files: files.value });
    reset();
    emit("sent");
    emit("close");
  } catch (e) {
    const { message: msg, fields } = parseAuthError(e);
    setErrors({
      department: fields.support_department_id,
      issue_type: fields.support_issue_type_id,
      body: fields.body,
    });
    const fileError = Object.entries(fields).find(([k]) => k.startsWith("attachments"))?.[1];
    message.value = fileError || (Object.keys(fields).length ? "" : msg) || t("guide.help.ticket.error");
  }
});

function reset() {
  resetForm();
  files.value = [];
  message.value = "";
}

/** Cancel keeps a draft for the next open; only a sent ticket clears the form. */
function close() {
  emit("close");
}
</script>
