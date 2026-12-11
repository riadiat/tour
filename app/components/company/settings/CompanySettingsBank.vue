<template>
  <!--
    GET/PUT company/bank-account (company-cycle doc §5). One account per
    company: saving replaces it. Before the endpoint is deployed (404) the
    card says so instead of showing a form that can't save.
  -->
  <CompanyLinkCard :title="t('company.settings.sections.bank')">
    <div v-if="pending && !loaded" class="h-24 animate-pulse rounded-control bg-surface-muted" aria-busy="true" />

    <div v-else-if="error && !loaded" class="flex flex-col items-start gap-2" role="alert">
      <p class="text-sm text-fg-muted">{{ t("company.common.load_error") }}</p>
      <CompanyButton variant="outline" size="sm" @click="() => refresh()">{{ t("company.common.retry") }}</CompanyButton>
    </div>

    <p v-else-if="!available" class="text-sm text-fg-muted">{{ t("company.settings.bank.soon") }}</p>

    <!-- Saved account -->
    <div v-else-if="account && !editing" class="flex flex-col gap-3">
      <dl class="flex flex-col gap-2 text-sm">
        <div class="flex items-center justify-between gap-3">
          <dt class="text-fg-muted">{{ t("company.settings.bank.bank") }}</dt>
          <dd class="font-semibold text-fg">{{ account.bankName || "—" }}</dd>
        </div>
        <div class="flex items-center justify-between gap-3">
          <dt class="text-fg-muted">{{ t("company.settings.bank.iban") }}</dt>
          <dd class="font-semibold text-fg" dir="ltr">{{ formatIban(account.iban) }}</dd>
        </div>
        <div class="flex items-center justify-between gap-3">
          <dt class="text-fg-muted">{{ t("company.settings.bank.holder") }}</dt>
          <dd class="font-semibold text-fg">{{ account.holderName || "—" }}</dd>
        </div>
      </dl>
      <p v-if="message" class="text-sm text-success-deep" role="status">{{ message }}</p>
      <CompanyButton variant="outline" @click="startEdit">{{ t("company.settings.bank.edit") }}</CompanyButton>
    </div>

    <!-- Add / edit -->
    <form v-else class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <p v-if="!account" class="text-sm text-fg-muted">{{ t("company.settings.no_bank") }}</p>
      <AppSelect
        name="bank_id"
        :items="banks"
        :label="t('company.settings.bank.bank')"
        :placeholder="t('company.settings.bank.bank_placeholder')"
        :disabled="saving"
      />
      <AppTextField
        name="iban"
        dir="ltr"
        autocomplete="off"
        :label="t('company.settings.bank.iban')"
        placeholder="SA00 0000 0000 0000 0000 0000"
        :hint="t('company.settings.bank.iban_hint')"
        :disabled="saving"
      />
      <AppTextField name="account_name" :label="t('company.settings.bank.holder')" :disabled="saving" />
      <p v-if="message" class="text-sm text-danger-deep" role="alert">{{ message }}</p>
      <div class="flex gap-2">
        <CompanyButton type="submit" class="flex-1" :disabled="saving">
          {{ saving ? t("company.settings.saving") : t("company.settings.bank.save") }}
        </CompanyButton>
        <CompanyButton v-if="account" variant="outline" :disabled="saving" @click="cancelEdit">
          {{ t("company.settings.cancel") }}
        </CompanyButton>
      </div>
    </form>

    <p class="text-xs text-fg-muted">{{ t("company.settings.payout_note") }}</p>
  </CompanyLinkCard>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { formatIban, normalizeIban, SAUDI_IBAN } from "~/composables/useGuideBankAccount";

const { t } = useI18n();
const { account, available, loaded, pending, error, refresh, banks, saving, save } = useCompanyBankAccount();

const editing = ref(false);
const message = ref("");

const schema = computed(() =>
  toTypedSchema(
    z.object({
      bank_id: z.string().min(1, t("company.settings.bank.errors.bank")),
      iban: z.string().refine((v) => SAUDI_IBAN.test(normalizeIban(v)), t("company.settings.bank.errors.iban")),
      account_name: z
        .string()
        .trim()
        .min(3, t("company.settings.bank.errors.holder"))
        .max(150, t("company.settings.bank.errors.holder")),
    })
  )
);

const empty = () => ({
  bank_id: account.value?.bankId ?? "",
  iban: account.value ? formatIban(account.value.iban) : "",
  account_name: account.value?.holderName ?? "",
});

// Its own form: the settings page's profile form must not submit these fields.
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
    await save({ bankId: v.bank_id, iban: v.iban, holderName: v.account_name });
    editing.value = false;
    message.value = t("company.settings.bank.saved");
  } catch (e) {
    const { message: serverMessage, fields } = parseAuthError(e);
    const holder = fields.account_name ?? fields.holder_name;
    if (fields.bank_id || fields.iban || holder) {
      setErrors({ bank_id: fields.bank_id, iban: fields.iban, account_name: holder });
    } else {
      message.value = serverMessage || t("company.common.error");
    }
  }
});
</script>
