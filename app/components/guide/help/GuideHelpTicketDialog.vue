<template>
  <AppDialog :open="open" :title="t('guide.help.ticket.title')" @close="close">
    <form :id="formId" class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <p v-if="fallback" class="text-[13px] text-fg-muted">{{ t("guide.help.ticket.via_contact") }}</p>
      <AppTextField name="subject" :label="t('guide.help.ticket.subject')" />
      <AppTextArea name="message" :label="t('guide.help.ticket.message')" :rows="5" />
      <p v-if="message" class="text-sm" :class="ok ? 'text-success' : 'text-danger'" :role="ok ? 'status' : 'alert'">
        {{ message }}
      </p>
    </form>

    <template #footer>
      <CompanyButton type="submit" :form="formId" :disabled="sending || ok">
        {{ sending ? t("guide.help.ticket.sending") : t("guide.help.ticket.send") }}
      </CompanyButton>
      <CompanyButton variant="outline" @click="close">{{ t(ok ? "guide.help.ticket.done" : "guide.help.ticket.cancel") }}</CompanyButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

const props = defineProps<{
  open: boolean;
  sending?: boolean;
  /** Sent through the contact form (255 characters). */
  fallback?: boolean;
  submit: (subject: string, message: string) => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();

const { t } = useI18n();
const formId = useId();

const schema = computed(() =>
  toTypedSchema(
    z.object({
      subject: z.string().trim().min(3, t("guide.help.ticket.errors.subject")).max(80, t("guide.help.ticket.errors.subject")),
      message: z
        .string()
        .trim()
        .min(10, t("guide.help.ticket.errors.message"))
        .max(props.fallback ? 200 : 2000, t("guide.help.ticket.errors.too_long")),
    })
  )
);

const { handleSubmit, resetForm } = useForm({ validationSchema: schema });

const message = ref("");
const ok = ref(false);

const onSubmit = handleSubmit(async (v) => {
  message.value = "";
  try {
    await props.submit(v.subject, v.message);
    ok.value = true;
    message.value = t("guide.help.ticket.sent");
  } catch (e) {
    ok.value = false;
    message.value = (e as { data?: { message?: string } })?.data?.message || t("guide.help.ticket.error");
  }
});

function close() {
  emit("close");
  if (ok.value) {
    resetForm();
    ok.value = false;
    message.value = "";
  }
}
</script>
