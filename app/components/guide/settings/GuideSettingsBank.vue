<template>
  <!--
    GET/PUT tours/guide/bank-account (useGuideBankAccount). Before the
    endpoint is deployed (404) the card keeps its "coming soon" note.
  -->
  <GuideSettingsCard :title="t('guide.settings.bank.title')">
    <div v-if="pending && !loaded" class="h-24 animate-pulse rounded-control bg-surface-muted" aria-busy="true" />

    <div v-else-if="error && !loaded" class="flex flex-col items-start gap-2 py-2" role="alert">
      <p class="text-sm text-fg-muted">{{ t("guide.settings.bank.load_error") }}</p>
      <CompanyButton variant="outline" @click="() => refresh()">{{ t("legal.common.retry") }}</CompanyButton>
    </div>

    <div v-else-if="!available" class="flex flex-col items-start gap-2 py-2">
      <span class="rounded-lg bg-surface-muted px-2 py-0.5 text-xs font-bold text-fg-muted">
        {{ t("guide.settings.bank.soon") }}
      </span>
      <p class="text-sm text-fg-muted">{{ t("guide.settings.bank.soon_desc") }}</p>
    </div>

    <!-- Saved account -->
    <div v-else-if="account && !editing" class="flex flex-col gap-3">
      <dl class="flex flex-col gap-2 text-sm">
        <div class="flex items-center justify-between gap-3">
          <dt class="text-fg-muted">{{ t("guide.settings.bank.bank") }}</dt>
          <dd class="font-semibold text-fg">{{ account.bankName || "—" }}</dd>
        </div>
        <div class="flex items-center justify-between gap-3">
          <dt class="text-fg-muted">{{ t("guide.settings.bank.iban") }}</dt>
          <dd class="font-semibold text-fg" dir="ltr">{{ formatIban(account.iban) }}</dd>
        </div>
        <div class="flex items-center justify-between gap-3">
          <dt class="text-fg-muted">{{ t("guide.settings.bank.holder") }}</dt>
          <dd class="font-semibold text-fg">{{ account.holderName || "—" }}</dd>
        </div>
      </dl>
      <p v-if="message" class="text-sm text-success-deep" role="status">{{ message }}</p>
      <CompanyButton variant="outline" class="w-full" @click="startEdit">{{ t("guide.settings.bank.edit") }}</CompanyButton>
    </div>

    <!-- Add / edit -->
    <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <p v-if="!account" class="text-sm text-fg-muted">{{ t("guide.settings.bank.empty") }}</p>
      <AppSelect
        name="bank_id"
        :items="banks"
        :label="t('guide.settings.bank.bank')"
        :placeholder="t('guide.settings.bank.bank_placeholder')"
        :disabled="saving"
      />
      <AppTextField
        name="iban"
        dir="ltr"
        autocomplete="off"
        :label="t('guide.settings.bank.iban')"
        placeholder="SA00 0000 0000 0000 0000 0000"
        :hint="t('guide.settings.bank.iban_hint')"
        :disabled="saving"
      />
      <AppTextField
        name="holder_name"
        autocomplete="name"
        :label="t('guide.settings.bank.holder')"
        :disabled="saving"
      />
      <p v-if="message" class="text-sm text-danger-deep" role="alert">{{ message }}</p>
      <div class="flex gap-2">
        <CompanyButton type="submit" class="flex-1" :disabled="saving">
          {{ saving ? t("guide.settings.saving") : t("guide.settings.bank.save") }}
        </CompanyButton>
        <CompanyButton v-if="account" variant="outline" :disabled="saving" @click="cancelEdit">
          {{ t("guide.settings.account.cancel") }}
        </CompanyButton>
      </div>
    </form>
  </GuideSettingsCard>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { formatIban, normalizeIban, SAUDI_IBAN } from "~/composables/useGuideBankAccount";

const { t } = useI18n();
const { account, available, loaded, pending, error, refresh, banks, saving, save } = useGuideBankAccount();

const editing = ref(false);
const message = ref("");

const schema = computed(() =>
  toTypedSchema(
    z.object({
      bank_id: z.string().min(1, t("guide.settings.bank.errors.bank")),
      iban: z.string().refine((v) => SAUDI_IBAN.test(normalizeIban(v)), t("guide.settings.bank.errors.iban")),
      holder_name: z.string().trim().min(2, t("guide.settings.bank.errors.holder")),
    })
  )
);

const empty = () => ({
  bank_id: account.value?.bankId ?? "",
  iban: account.value ? formatIban(account.value.iban) : "",
  holder_name: account.value?.holderName ?? "",
});

const { handleSubmit, resetForm, setErrors } = useForm({ validationSchema: schema, initialValues: empty() });

// Prefill once the saved account arrives (the request runs client-side).
watch(account, () => resetForm({ values: empty() }));

function startEdit() {
  message.value = "";
  resetForm({ values: empty() });
  editing.value = true;
}

function cancelEdit() {
  message.value = "";
  editing.value = false;
}

const onSubmit = handleSubmit(async (v) => {
  message.value = "";
  try {
    await save({ bankId: v.bank_id, iban: v.iban, holderName: v.holder_name });
    editing.value = false;
    message.value = t("guide.settings.bank.saved");
  } catch (e) {
    const { message: serverMessage, fields } = parseAuthError(e);
    if (fields.bank_id || fields.iban || fields.holder_name) {
      setErrors({ bank_id: fields.bank_id, iban: fields.iban, holder_name: fields.holder_name });
    } else {
      message.value = serverMessage || t("guide.settings.bank.save_error");
    }
  }
});
</script>
