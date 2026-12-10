<template>
  <AppDialog :open="!!code" size="sm" :title="t('company.booking.message.title', { code })" @close="close">
    <form :id="formId" class="flex flex-col gap-3" novalidate @submit.prevent="onSubmit">
      <p class="text-meta text-fg-muted">{{ t("company.booking.message.hint") }}</p>
      <label :for="fieldId" class="sr-only">{{ t("company.booking.message.label") }}</label>
      <textarea
        :id="fieldId"
        v-model="text"
        rows="4"
        maxlength="500"
        dir="auto"
        :disabled="sent"
        :placeholder="t('company.booking.message.placeholder')"
        class="w-full rounded-tile border border-border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
      />
      <p class="text-end text-xs text-fg-muted" dir="ltr">{{ text.trim().length }}/500</p>
      <p v-if="feedback" class="text-sm" :class="sent ? 'text-success-deep' : 'text-danger-deep'" :role="sent ? 'status' : 'alert'">
        {{ feedback }}
      </p>
    </form>

    <template #footer>
      <CompanyButton type="submit" :form="formId" :disabled="sending || sent || text.trim().length < 2">
        {{ sending ? t("company.booking.message.sending") : t("company.booking.message.send") }}
      </CompanyButton>
      <CompanyButton variant="outline" @click="close">{{ t(sent ? "company.booking.message.done" : "company.booking.message.cancel") }}</CompanyButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
/** `code`: the booking to message; `null` closes the dialog. */
const props = defineProps<{ code: string | null }>();
const emit = defineEmits<{ close: [] }>();

const { t } = useI18n();
const formId = useId();
const fieldId = useId();
const { sending, send } = useCompanyBookingMessage();

const text = ref("");
const sent = ref(false);
const feedback = ref("");

watch(
  () => props.code,
  () => {
    text.value = "";
    sent.value = false;
    feedback.value = "";
  }
);

async function onSubmit() {
  const code = props.code;
  const body = text.value.trim();
  if (!code || body.length < 2 || sending.value) return;
  feedback.value = "";
  const error = await send(code, body);
  sent.value = !error;
  feedback.value = error ?? t("company.booking.message.sent");
}

function close() {
  emit("close");
}
</script>
