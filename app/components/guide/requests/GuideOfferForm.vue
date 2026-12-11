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

        <!-- Inclusions and terms: one offer body for guides and companies. -->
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
          <AppTextField
            name="valid_until"
            type="date"
            :min="today"
            :label="t('company.offer.fields.valid_until')"
            :hint="t('cycle.valid_default')"
          />
        </div>
        <AppTextArea name="notes" :rows="3" :label="t('company.offer.fields.notes')" />

        <!-- Terms from offer-terms + the group total; only what's known. -->
        <div v-if="summary.length" class="flex flex-col gap-1.5 rounded-xl bg-primary/5 px-4 py-3 text-sm text-fg">
          <p v-for="line in summary" :key="line">{{ line }}</p>
        </div>

        <p v-if="serverError" class="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger-deep" role="alert">
          {{ serverError }}
          <NuxtLink v-if="licenseLink" :to="licenseLink" class="ms-1 underline">{{ t("cycle.renew_license") }}</NuxtLink>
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
// Offer composer for one client request. Guides and companies send the same
// body (offer cycle 2026-12-10 §2.2): price, child price, duration, stops,
// included / excluded, valid_until (default: 48 h), free-cancellation days,
// notes; guides may also start from a published tour (template_id).
// - Guide (default): POST tours/guide/requests/{id}/offers; commission /
//   validity / templates come from GET …/offer-terms (optional).
// - Company (`submit` given): POST company/requests/{id}/offers via the parent.
// Errors branch on `data.reason`: already_offered (409), request_closed (410),
// license_expired (403). Emits `sent` with the offer as the API returned it.
import { useFieldArray, useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import * as z from "zod";
import { mdiCheckCircle, mdiClose, mdiPlus } from "@mdi/js";
import type { GuideOfferPayload, GuideOfferTerms } from "~/composables/useGuideRequests";
import type { OfferView } from "~/composables/useOfferCycle";
import type { CompanyOfferPayload } from "~/composables/useCompanyRequests";

const props = defineProps<{
  request: { id: string; travelers: number | null; adults?: number | null; children?: number | null };
  /** Company mode: sends the offer (throws the API error on failure). */
  submit?: (payload: CompanyOfferPayload) => Promise<unknown>;
  /** Where "back" / "cancel" go (default: the guide's requests list). */
  backTo?: string;
}>();
const emit = defineEmits<{ sent: [offer: OfferView | null]; unavailable: [] }>();

const { t } = useI18n();
const localePath = useLocalePath();
const { sar } = useMoney();

const isCompany = !!props.submit;
const back = computed(() => props.backTo ?? localePath("/guide/requests"));
// Guide endpoints only for guides: a company must not call tours/guide/*.
const guide = isCompany ? null : useGuideRequestActions();
/** Where an expired licence is renewed. */
const licensePath = computed(() => (isCompany ? localePath("/company/settings") : localePath("/guide/account")));
const licenseLink = ref("");

const { data: terms, status: termsStatus } = useAsyncData<GuideOfferTerms | null>(
  () => `guide-offer-terms-${props.request.id}`,
  () => (guide ? guide.offerTerms(props.request.id).catch(() => null) : Promise.resolve(null)),
  { server: false, immediate: !isCompany }
);
const termsLoading = computed(() => !isCompany && (termsStatus.value === "idle" || termsStatus.value === "pending"));

/** Today in Riyadh as YYYY-MM-DD, the earliest "valid until"; the latest is 30 days on. */
const riyadhDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: EVENT_TIME_ZONE }).format(d);
const today = riyadhDay(new Date());
const lastValidDay = riyadhDay(new Date(Date.now() + 30 * 86_400_000));
/** Max rows in program / included / excluded. */
const MAX_ITEMS = 30;
/** One entry per non-empty line. */
const lines = (v?: string) => (v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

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
      stops: z
        .array(z.object({ time: z.string().optional(), title: z.string().trim().max(150).optional() }))
        .refine((list) => list.filter((x) => x.title).length <= MAX_ITEMS, t("cycle.errors.max_items", { n: MAX_ITEMS })),
      // Optional extras of the shared offer body.
      child_price: optionalNumber(z.number({ error: errPrice }).min(0, errPrice)),
      included: z.string().max(2000).optional().refine((v) => lines(v).length <= MAX_ITEMS, t("cycle.errors.max_items", { n: MAX_ITEMS })),
      excluded: z.string().max(2000).optional().refine((v) => lines(v).length <= MAX_ITEMS, t("cycle.errors.max_items", { n: MAX_ITEMS })),
      cancel_days: optionalNumber(
        z.number({ error: t("cycle.errors.cancel_days") }).int(t("cycle.errors.cancel_days")).min(0, t("cycle.errors.cancel_days")).max(60, t("cycle.errors.cancel_days"))
      ),
      valid_until: z
        .string()
        .optional()
        .refine((v) => !v || (v >= today && v <= lastValidDay), t("cycle.errors.valid_until")),
      notes: z.string().trim().max(1000, t("company.offer.errors.notes")).optional(),
    }).refine((v) => v.child_price == null || v.price == null || v.child_price <= v.price, {
      message: t("cycle.errors.child_price"),
      path: ["child_price"],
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
  const out: string[] = [];
  const price = Number(values.price);
  const child = Number(values.child_price);
  const childPrice = values.child_price != null && Number.isFinite(child) ? child : price;
  const { adults, children, travelers } = props.request;
  // Children at the child price when the request splits the party; else everyone at the adult price.
  const total = adults != null ? adults * price + (children ?? 0) * childPrice : travelers ? travelers * price : 0;
  if (price > 0 && total > 0) out.push(t("guide.offer.total", { total: sar(total) }));
  if (terms.value?.commission != null) out.push(t("guide.offer.commission", { n: terms.value.commission }));
  if (terms.value?.validHours != null) out.push(plural(t, "guide.offer.valid", terms.value.validHours));
  return out;
});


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
    expires_at: "valid_until",
    price: "price",
    child_price: "child_price",
    program: "stops",
    notes: "notes",
  };
  return map[base] ?? null;
}

const onSubmit = handleSubmit(async (v) => {
  serverError.value = "";
  licenseLink.value = "";
  // Rows left empty are dropped; a stop needs at least a title.
  const stops = v.stops.filter((s) => s.title).map((s) => ({ time: s.time ?? "", title: s.title ?? "" }));
  const payload: GuideOfferPayload = {
    price_per_person: v.price,
    ...(v.child_price != null ? { child_price_per_person: v.child_price } : {}),
    ...(v.duration ? { duration: v.duration } : {}),
    stops,
    ...(lines(v.included).length ? { included: lines(v.included) } : {}),
    ...(lines(v.excluded).length ? { excluded: lines(v.excluded) } : {}),
    ...(v.cancel_days != null ? { free_cancellation_days: v.cancel_days } : {}),
    ...(v.valid_until ? { valid_until: v.valid_until } : {}),
    ...(v.notes ? { notes: v.notes } : {}),
    ...(!isCompany && v.template_id ? { template_id: String(v.template_id) } : {}),
  };

  try {
    if (props.submit) {
      // Same body under the company's names (`program`, `child_price`); the
      // parent keeps the sent offer it gets back.
      const { stops: program, child_price_per_person: child_price, template_id: _t, ...rest } = payload;
      await props.submit({ ...rest, program, ...(child_price != null ? { child_price } : {}) });
      sent.value = true;
      emit("sent", null);
      return;
    }
    const offer = await guide!.sendOffer(props.request.id, payload);
    sent.value = true;
    emit("sent", offer);
  } catch (err) {
    showError(err);
  }
});

function showError(err: unknown) {
  const { status, fields: errors, message } = parseAuthError(err);
  const reason = offerErrorReason(err);
  // A company endpoint that isn't deployed yet.
  if (isCompany && !reason && (status === 404 || status === 405)) return emit("unavailable");
  if (reason === "already_offered") {
    serverError.value = t("company.offer.errors.already_offered");
    return;
  }
  if (reason === "request_closed") {
    serverError.value = t("company.offer.errors.closed");
    return;
  }
  if (reason === "license_expired") {
    serverError.value = t("cycle.errors.license_expired");
    licenseLink.value = licensePath.value;
    return;
  }
  if (status === 429) {
    serverError.value = t("cycle.errors.too_many");
    return;
  }
  if (status === 403) {
    serverError.value = isCompany ? t("company.offer.errors.forbidden") : t("guide.errors.generic");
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
  serverError.value = isCompany ? t("company.common.error") : t("guide.errors.generic");
}
</script>
