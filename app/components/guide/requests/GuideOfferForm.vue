<template>
  <!-- Sent: replaces the form so it can't be submitted twice. -->
  <CompanySectionCard v-if="sent">
    <div class="flex flex-col items-center gap-3 py-8 text-center">
      <span class="grid size-14 place-items-center rounded-full bg-success/10 text-success">
        <AppIcon :path="mdiCheckCircle" :size="32" />
      </span>
      <h2 class="text-xl font-bold text-fg">{{ t("guide.offer.sent_title") }}</h2>
      <p class="text-fg-muted">{{ t("guide.offer.sent_body") }}</p>
      <CompanyButton :to="localePath('/guide/requests')" variant="outline" class="mt-2">
        {{ t("guide.requests.back") }}
      </CompanyButton>
    </div>
  </CompanySectionCard>

  <form v-else novalidate @submit="onSubmit">
    <CompanySectionCard :title="t('guide.offer.title')" :subtitle="t('guide.offer.subtitle')">
      <div class="flex flex-col gap-5">
        <AppSelect
          v-if="terms?.templates.length"
          name="template_id"
          :items="terms.templates"
          item-title="title"
          item-value="id"
          :label="t('guide.offer.template')"
          :placeholder="t('guide.offer.template_none')"
        />

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AppTextField
            name="price"
            type="number"
            inputmode="decimal"
            min="1"
            :label="t('guide.offer.price')"
          />
          <AppTextField name="duration" :label="t('guide.offer.duration')" :placeholder="t('guide.offer.duration_ph')" />
        </div>

        <!-- Program: time + stop per row, in reading order. -->
        <fieldset class="flex flex-col gap-3">
          <legend class="mb-2 text-sm font-medium text-fg">{{ t("guide.offer.stops") }}</legend>
          <div
            v-for="(field, i) in fields"
            :key="field.key"
            class="flex items-start gap-3 rounded-xl bg-surface-muted p-3"
          >
            <div class="w-[130px] shrink-0">
              <AppTextField :name="`stops[${i}].time`" type="time" :aria-label="t('guide.offer.stop_time')" />
            </div>
            <div class="min-w-0 flex-1">
              <AppTextField
                :name="`stops[${i}].title`"
                :placeholder="t('guide.offer.stop_title')"
                :aria-label="t('guide.offer.stop_title')"
              />
            </div>
            <button
              v-if="fields.length > 1"
              type="button"
              class="mt-1.5 grid size-8 shrink-0 place-items-center rounded-full text-fg-subtle transition hover:bg-danger/10 hover:text-danger"
              :aria-label="t('guide.offer.remove_stop')"
              @click="remove(i)"
            >
              <AppIcon :path="mdiClose" :size="18" />
            </button>
          </div>
          <CompanyDashedButton @click="push({ time: '', title: '' })">
            <span class="inline-flex items-center gap-1.5">
              <AppIcon :path="mdiPlus" :size="18" />
              {{ t("guide.offer.add_stop") }}
            </span>
          </CompanyDashedButton>
        </fieldset>

        <!-- Terms from offer-terms + the group total; only what's known. -->
        <div v-if="summary.length" class="flex flex-col gap-1.5 rounded-xl bg-primary/5 px-4 py-3 text-sm text-fg">
          <p v-for="line in summary" :key="line">{{ line }}</p>
        </div>

        <p v-if="serverError" class="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger" role="alert">
          {{ serverError }}
        </p>

        <div class="flex flex-wrap items-center gap-3">
          <CompanyButton type="submit" size="lg" :disabled="isSubmitting">
            {{ t("guide.offer.submit") }}
          </CompanyButton>
          <CompanyButton :to="localePath('/guide/requests')" variant="ghost" size="lg">
            {{ t("guide.offer.cancel") }}
          </CompanyButton>
        </div>
      </div>
    </CompanySectionCard>
  </form>
</template>

<script setup lang="ts">
// Offer composer for one client request:
// POST tours/guide/requests/{id}/offers { price_per_person, duration?, stops[], template_id? }.
// Commission / validity / templates come from GET …/offer-terms; if that
// fails the form still works, it just doesn't show them.
import { useFieldArray, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import { mdiCheckCircle, mdiClose, mdiPlus } from "@mdi/js";
import type { GuideRequestItem } from "~/composables/useGuideRequests";

const props = defineProps<{ request: GuideRequestItem }>();

const { t } = useI18n();
const localePath = useLocalePath();
const { sar } = useMoney();
const { offerTerms, sendOffer } = useGuideRequests();

const { data: terms } = useAsyncData(
  () => `guide-offer-terms-${props.request.id}`,
  () => offerTerms(props.request.id).catch(() => null),
  { server: false }
);

const schema = computed(() => {
  const errPrice = t("guide.offer.err_price");
  return toTypedSchema(
    z.object({
      template_id: z.union([z.string(), z.number()]).optional(),
      price: z.preprocess(
        (v) => (v === "" || v == null ? undefined : Number(v)),
        z.number({ error: errPrice }).positive(errPrice)
      ),
      duration: z.string().trim().max(100).optional(),
      stops: z.array(z.object({ time: z.string().optional(), title: z.string().trim().max(150).optional() })),
    })
  );
});

const { handleSubmit, isSubmitting, values, setFieldError } = useForm({
  validationSchema: schema,
  initialValues: { stops: [{ time: "", title: "" }] },
});
const { fields, push, remove } = useFieldArray<{ time: string; title: string }>("stops");

const sent = ref(false);
const serverError = ref("");

const summary = computed(() => {
  const lines: string[] = [];
  const price = Number(values.price);
  const n = props.request.travelers;
  if (price > 0 && n) lines.push(t("guide.offer.total", { total: sar(price * n) }));
  if (terms.value?.commission != null) lines.push(t("guide.offer.commission", { n: terms.value.commission }));
  if (terms.value?.validHours != null) lines.push(t("guide.offer.valid", { n: terms.value.validHours }));
  return lines;
});

const onSubmit = handleSubmit(async (v) => {
  serverError.value = "";
  try {
    await sendOffer(props.request.id, {
      price_per_person: v.price,
      ...(v.duration ? { duration: v.duration } : {}),
      // Rows left empty are dropped; a stop needs at least a title.
      stops: v.stops.filter((s) => s.title).map((s) => ({ time: s.time ?? "", title: s.title ?? "" })),
      ...(v.template_id ? { template_id: String(v.template_id) } : {}),
    });
    sent.value = true;
  } catch (err) {
    const { status, reason, fields: errors, message } = parseAuthError(err);
    if (reason === "already_offered" || status === 404) {
      serverError.value = t("guide.offer.not_found");
      return;
    }
    if (errors.price_per_person) setFieldError("price", errors.price_per_person);
    if (errors.duration) setFieldError("duration", errors.duration);
    if (!errors.price_per_person && !errors.duration) {
      serverError.value = status === 422 && message ? message : t("guide.errors.generic");
    }
  }
});
</script>
