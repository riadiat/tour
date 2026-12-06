<template>
  <form class="flex flex-col gap-6" novalidate @submit.prevent="send">
    <CompanyPageHeader
      :title="t('company.offer.title', { title: draft.title })"
      :breadcrumb="[
        { label: t('company.requests.title'), to: requestsTo },
        { label: `#${draft.requestRef}` },
        { label: t('company.offer.crumb') },
      ]"
    />

    <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
      <!-- Offer sections (start column) -->
      <div class="flex min-w-0 flex-col gap-5">
        <CompanySectionCard :index="1" :title="t('company.offer.sections.price')">
          <div class="grid gap-4 sm:grid-cols-2">
            <AppTextField name="price" type="number" inputmode="numeric" :label="t('company.offer.fields.price')">
              <template #suffix><span class="text-sm">{{ t("tours.currency") }}</span></template>
            </AppTextField>
            <AppTextField name="dates" :label="t('company.offer.fields.dates')" />
            <AppTextField name="validity" :label="t('company.offer.fields.validity')" />
            <AppTextField name="deposit" type="number" inputmode="numeric" :label="t('company.offer.fields.deposit')">
              <template #suffix><span class="text-sm">%</span></template>
            </AppTextField>
          </div>
        </CompanySectionCard>

        <CompanyOfferItinerary />

        <CompanyOfferStay :stay="draft.stay" :services="draft.services" />

        <CompanySectionCard :index="4" :title="t('company.offer.sections.policy')">
          <div class="grid gap-4 sm:grid-cols-2">
            <AppTextField name="cancellation" :label="t('company.offer.fields.cancellation')" />
            <AppTextField name="refund" :label="t('company.offer.fields.refund')" />
            <div class="sm:col-span-2">
              <AppTextArea name="message" :rows="3" :label="t('company.offer.fields.message')" />
            </div>
          </div>
        </CompanySectionCard>
      </div>

      <!-- Context + summary (end column, sticky on desktop) -->
      <aside class="flex flex-col gap-4 lg:sticky lg:top-[124px]">
        <CompanyOfferRequestCard :facts="draft.facts" />
        <CompanyOfferPreview :price-per-person="values.price" :travelers="draft.travelers" />
        <CompanyButton type="submit" size="lg" :disabled="loading">{{ t("company.offer.send") }}</CompanyButton>
        <CompanyButton variant="outline" size="lg" :disabled="loading" @click="saveDraft">
          {{ t("company.offer.save_draft") }}
        </CompanyButton>
      </aside>
    </div>
  </form>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import type { OfferDraft, OfferForm } from "~/types/company";

// Offer builder: owns the form state/validation and lays out the sections.
// Persistence is the caller's job (`submit` event), keeping this view pure UI.
const props = defineProps<{ draft: OfferDraft; loading?: boolean; requestsTo: string }>();
const emit = defineEmits<{ submit: [values: OfferForm, opts: { draft: boolean }] }>();

const { t } = useI18n();

const schema = computed(() =>
  toTypedSchema(
    z.object({
      price: z.coerce.number().positive(t("company.offer.errors.price")),
      dates: z.string().min(1, t("company.common.required")),
      deposit: z.coerce.number().min(0).max(100, t("company.offer.errors.deposit")),
      validity: z.string().min(1, t("company.common.required")),
      days: z.array(z.string()).min(1),
      includes: z.array(z.string()),
      services: z.array(z.string()),
      cancellation: z.string().min(1, t("company.common.required")),
      refund: z.string(),
      message: z.string(),
    })
  )
);

const { handleSubmit, values } = useForm({
  validationSchema: schema,
  initialValues: props.draft.form,
});

const send = handleSubmit((v) => emit("submit", v as OfferForm, { draft: false }));
// Drafts skip validation: a half-written offer is still worth saving.
const saveDraft = () => emit("submit", values as OfferForm, { draft: true });
</script>
