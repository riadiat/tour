<template>
  <!-- Sent: replaces the form so it can't be submitted twice. -->
  <CompanySectionCard v-if="sent">
    <div class="flex flex-col items-center gap-3 py-8 text-center">
      <span class="grid size-14 place-items-center rounded-full bg-success/10 text-success-deep">
        <AppIcon :path="mdiCheckCircle" :size="32" />
      </span>
      <h2 class="text-xl font-bold text-fg">{{ t("guide.offer.sent_title") }}</h2>
      <p class="text-fg-muted">{{ t("guide.offer.sent_body") }}</p>
      <CompanyButton :to="back" variant="outline" class="mt-2">
        {{ t("guide.requests.back") }}
      </CompanyButton>
    </div>
  </CompanySectionCard>

  <form v-else novalidate @submit="onSubmit">
    <CompanySectionCard :title="t('guide.offer.title')" :subtitle="t('guide.offer.subtitle')">
      <div class="flex flex-col gap-5">
        <!-- offer-terms can take a few seconds; the form stays usable meanwhile. -->
        <template v-if="!isCompany">
          <div
            v-if="termsLoading"
            class="flex items-center gap-2 rounded-xl bg-surface-muted px-4 py-3 text-sm text-fg-muted"
            role="status"
          >
            <span class="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden="true" />
            {{ t("guide.offer.terms_loading") }}
          </div>
          <AppSelect
            v-else-if="terms?.templates.length"
            name="template_id"
            :items="terms.templates"
            item-title="title"
            item-value="id"
            :label="t('guide.offer.template')"
            :placeholder="t('guide.offer.template_none')"
          />
        </template>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AppTextField
            name="price"
            type="number"
            inputmode="decimal"
            min="1"
            :label="t('guide.offer.price')"
          />
          <AppTextField
            v-if="isCompany"
            name="child_price"
            type="number"
            inputmode="decimal"
            min="0"
            :label="t('company.offer.fields.child_price')"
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
              class="mt-1.5 grid size-8 shrink-0 place-items-center rounded-full text-fg-muted transition hover:bg-danger/10 hover:text-danger-deep relative before:absolute before:-inset-1.5 before:content-['']"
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

        <!-- Company offers carry their inclusions and terms too. -->
        <template v-if="isCompany">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AppTextArea
              name="included"
              :rows="4"
              :label="t('company.offer.fields.included')"
              :hint="t('company.offer.fields.one_per_line')"
            />
            <AppTextArea
              name="excluded"
              :rows="4"
              :label="t('company.offer.fields.excluded')"
              :hint="t('company.offer.fields.one_per_line')"
            />
          </div>
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <AppTextField
              name="cancel_days"
              type="number"
              inputmode="numeric"
              min="0"
              :label="t('company.offer.fields.free_cancellation_days')"
            />
            <AppTextField name="valid_until" type="date" :min="today" :label="t('company.offer.fields.valid_until')" />
          </div>
          <AppTextArea name="notes" :rows="3" :label="t('company.offer.fields.notes')" />
        </template>

        <!-- Terms from offer-terms + the group total; only what's known. -->
        <div v-if="summary.length" class="flex flex-col gap-1.5 rounded-xl bg-primary/5 px-4 py-3 text-sm text-fg">
          <p v-for="line in summary" :key="line">{{ line }}</p>
        </div>

        <p v-if="serverError" class="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger-deep" role="alert">
          {{ serverError }}
        </p>

        <div class="flex flex-wrap items-center gap-3">
          <CompanyButton type="submit" size="lg" :disabled="isSubmitting">
            {{ isSubmitting ? t("guide.offer.submitting") : t("guide.offer.submit") }}
          </CompanyButton>
          <CompanyButton :to="back" variant="ghost" size="lg">
            {{ t("guide.offer.cancel") }}
          </CompanyButton>
        </div>
      </div>
    </CompanySectionCard>
  </form>
</template>

<script setup lang="ts">
// Offer composer for one client request.
// - Guide (default): POST tours/guide/requests/{id}/offers
//   { price_per_person, duration?, stops[], template_id? }. Commission /
//   validity / templates come from GET …/offer-terms; if that fails the form
//   still works, it just doesn't show them.
// - Company (`submit` given): the same fields plus child price, included /
//   excluded, free-cancellation days, valid-until and notes, sent through the
//   parent's `submit` (POST company/requests/{id}/offers). Emits `sent` on
//   success and `unavailable` when the endpoint isn't live (404 / 405).
import { useFieldArray, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import { mdiCheckCircle, mdiClose, mdiPlus } from "@mdi/js";
import type { GuideOfferTerms } from "~/composables/useGuideRequests";
import type { CompanyOfferPayload } from "~/composables/useCompanyRequests";

const props = defineProps<{
  request: { id: string; travelers: number | null };
  /** Company mode: sends the offer (throws the API error on failure). */
  submit?: (payload: CompanyOfferPayload) => Promise<void>;
  /** Where "back" / "cancel" go (default: the guide's requests list). */
  backTo?: string;
}>();
const emit = defineEmits<{ sent: []; unavailable: [] }>();

const { t } = useI18n();
const localePath = useLocalePath();
const { sar } = useMoney();

const isCompany = !!props.submit;
const back = computed(() => props.backTo ?? localePath("/guide/requests"));
// Guide endpoints only for guides: a company must not call tours/guide/*.
const guide = isCompany ? null : useGuideRequests();

const { data: terms, status: termsStatus } = useAsyncData<GuideOfferTerms | null>(
  () => `guide-offer-terms-${props.request.id}`,
  () => (guide ? guide.offerTerms(props.request.id).catch(() => null) : Promise.resolve(null)),
  { server: false, immediate: !isCompany }
);
const termsLoading = computed(() => !isCompany && (termsStatus.value === "idle" || termsStatus.value === "pending"));

/** Today in Riyadh as YYYY-MM-DD, the earliest "valid until". */
const today = new Intl.DateTimeFormat("en-CA", { timeZone: EVENT_TIME_ZONE }).format(new Date());

const optionalNumber = (inner: z.ZodNumber) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), inner.optional());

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
      // Company extras (absent from the guide form, so always optional).
      child_price: optionalNumber(z.number({ error: errPrice }).min(0, errPrice)),
      included: z.string().max(2000).optional(),
      excluded: z.string().max(2000).optional(),
      cancel_days: optionalNumber(
        z.number({ error: t("company.offer.errors.cancel_days") }).int(t("company.offer.errors.cancel_days")).min(0, t("company.offer.errors.cancel_days")).max(365, t("company.offer.errors.cancel_days"))
      ),
      valid_until: z
        .string()
        .optional()
        .refine((v) => !v || v >= today, t("company.offer.errors.expires")),
      notes: z.string().trim().max(1000, t("company.offer.errors.notes")).optional(),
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

/** One entry per non-empty line. */
const lines = (v?: string) => (v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

/** API field (`stops.0.title`, `included.2`) → this form's field name. */
function localField(apiField: string): string | null {
  const stop = apiField.match(/^stops\.(\d+)\.(time|title)$/);
  if (stop) return `stops[${stop[1]}].${stop[2]}`;
  const base = apiField.split(".")[0] ?? "";
  const map: Record<string, string> = {
    price_per_person: "price",
    child_price_per_person: "child_price",
    duration: "duration",
    included: "included",
    excluded: "excluded",
    free_cancellation_days: "cancel_days",
    valid_until: "valid_until",
    notes: "notes",
  };
  return map[base] ?? null;
}

const onSubmit = handleSubmit(async (v) => {
  serverError.value = "";
  // Rows left empty are dropped; a stop needs at least a title.
  const stops = v.stops.filter((s) => s.title).map((s) => ({ time: s.time ?? "", title: s.title ?? "" }));

  if (props.submit) {
    await submitCompany({
      price_per_person: v.price,
      ...(v.child_price != null ? { child_price_per_person: v.child_price } : {}),
      ...(v.duration ? { duration: v.duration } : {}),
      stops,
      ...(lines(v.included).length ? { included: lines(v.included) } : {}),
      ...(lines(v.excluded).length ? { excluded: lines(v.excluded) } : {}),
      ...(v.cancel_days != null ? { free_cancellation_days: v.cancel_days } : {}),
      ...(v.valid_until ? { valid_until: v.valid_until } : {}),
      ...(v.notes ? { notes: v.notes } : {}),
    });
    return;
  }

  try {
    await guide!.sendOffer(props.request.id, {
      price_per_person: v.price,
      ...(v.duration ? { duration: v.duration } : {}),
      stops,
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

async function submitCompany(payload: CompanyOfferPayload) {
  try {
    await props.submit!(payload);
    emit("sent");
  } catch (err) {
    const { status, reason, fields: errors, message } = parseAuthError(err);
    if (status === 404 || status === 405) return emit("unavailable");
    if (status === 409 || reason === "already_offered") {
      serverError.value = t("company.offer.errors.already_offered");
      return;
    }
    if (status === 410 || reason === "closed") {
      serverError.value = t("company.offer.errors.closed");
      return;
    }
    if (status === 403) {
      serverError.value = t("company.offer.errors.forbidden");
      return;
    }
    if (status === 422) {
      let shown = false;
      for (const [apiField, text] of Object.entries(errors)) {
        const local = localField(apiField);
        if (local) {
          setFieldError(local as never, text);
          shown = true;
        }
      }
      if (!shown) serverError.value = message || t("company.common.error");
      return;
    }
    serverError.value = t("company.common.error");
  }
}
</script>
