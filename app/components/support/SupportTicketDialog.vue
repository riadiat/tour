<template>
  <AppDialog :open="open" :title="t('support.new.title')" @close="close">
    <form :id="formId" class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <div v-if="categoriesError" class="flex flex-wrap items-center gap-2 text-meta text-danger-deep" role="alert">
        {{ t("support.new.lookups_error") }}
        <CompanyButton size="sm" variant="outline" @click="emit('retry-categories')">{{ t("legal.common.retry") }}</CompanyButton>
      </div>

      <AppSelect
        name="category"
        :items="categories"
        item-title="label"
        item-value="key"
        :label="t('support.new.category')"
        :placeholder="categoriesPending ? t('guide.loading') : t('support.new.category_ph')"
        :hint="selected?.description"
      />
      <AppSelect
        name="issue_type"
        :items="selected?.issueTypes ?? []"
        item-title="label"
        item-value="key"
        :label="t('support.new.issue_type')"
        :placeholder="t(selected ? 'support.new.issue_type_ph' : 'support.new.issue_type_first')"
        :disabled="!selected"
      />

      <!-- The item the ticket is about, when the category needs one. -->
      <div v-if="needsRef" class="flex flex-col gap-2 rounded-tile border border-border p-3">
        <label class="block">
          <span class="text-sm font-medium text-fg">{{ t(`support.new.related.${refKind}`) }}</span>
          <input
            v-model="relatedQuery"
            type="search"
            :placeholder="t('support.new.related.search')"
            class="mt-1.5 w-full rounded-control border border-border bg-surface px-3.5 py-2 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
          />
        </label>
        <AppSelect
          name="related_id"
          :items="relatedItems"
          item-title="label"
          item-value="id"
          :aria-label="t(`support.new.related.${refKind}`)"
          :placeholder="relatedPending ? t('guide.loading') : t('support.new.related.choose')"
        />
        <p v-if="relatedError" class="text-xs text-danger-deep" role="alert">{{ t("support.new.related.load_error") }}</p>
        <p v-else-if="!relatedPending && !relatedItems.length" class="text-xs text-fg-muted">
          {{ relatedQuery.trim() ? t("support.new.related.no_match") : t("support.new.related.none") }}
        </p>
      </div>

      <AppTextField name="subject" :label="t('support.new.subject')" :placeholder="t('support.new.subject_ph')" />
      <AppTextArea name="message" :label="t('support.new.message')" :placeholder="t('support.new.message_ph')" :rows="5" />

      <AppRadioGroup name="contact_method" :items="contactMethods" :label="t('support.new.contact')" />

      <SupportFiles ref="filesRef" v-model="files" :disabled="sending" />

      <p v-if="message" class="text-sm text-danger-deep" role="alert">{{ message }}</p>
    </form>

    <template #footer>
      <CompanyButton type="submit" :form="formId" :disabled="sending || categoriesPending">
        {{ sending ? t("support.sending") : t("support.new.send") }}
      </CompanyButton>
      <CompanyButton variant="outline" @click="close">{{ t("support.cancel") }}</CompanyButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import {
  CONTACT_METHODS,
  TICKET_MESSAGE,
  TICKET_SUBJECT,
  supportError,
  useRetryMessage,
  type HelpTicket,
  type NewTicket,
  type RelatedItem,
  type SupportCategory,
} from "~/composables/useSupport";

const props = defineProps<{
  open: boolean;
  sending?: boolean;
  categories: SupportCategory[];
  categoriesPending?: boolean;
  categoriesError?: boolean;
  submit: (p: NewTicket) => Promise<HelpTicket | null>;
  loadRelated: (category: string, q?: string) => Promise<RelatedItem[]>;
  /** Category key to preselect when the dialog opens (if the account has it). */
  preset?: string;
}>();
// `sent` fires after a successful submit; the dialog then resets and closes,
// and the page shows the confirmation (the tickets list is already refreshed).
const emit = defineEmits<{ close: []; sent: [ticket: HelpTicket | null]; "retry-categories": [] }>();

const { t } = useI18n();
const retryMessage = useRetryMessage();
const formId = useId();

// The chosen category decides whether `related_id` is required; kept in a ref
// so the schema can read it before `useForm` exists.
const categoryKey = ref("");
const selected = computed(() => props.categories.find((c) => c.key === categoryKey.value) ?? null);
const needsRef = computed(() => !!selected.value?.requiresReference);
const refKind = computed(() =>
  ["booking", "trip_request", "tour"].includes(selected.value?.requiresReference ?? "")
    ? selected.value!.requiresReference
    : "other"
);

const schema = computed(() => {
  const required = (key: string) => z.string({ error: t(key) }).min(1, t(key));
  return toTypedSchema(
    z.object({
      category: required("support.new.errors.category"),
      issue_type: required("support.new.errors.issue_type"),
      related_id: needsRef.value ? required("support.new.errors.related") : z.string().optional(),
      subject: z
        .string({ error: t("support.new.errors.subject", TICKET_SUBJECT) })
        .trim()
        .min(TICKET_SUBJECT.min, t("support.new.errors.subject", TICKET_SUBJECT))
        .max(TICKET_SUBJECT.max, t("support.new.errors.subject", TICKET_SUBJECT)),
      message: z
        .string({ error: t("support.new.errors.message", TICKET_MESSAGE) })
        .trim()
        .min(TICKET_MESSAGE.min, t("support.new.errors.message", TICKET_MESSAGE))
        .max(TICKET_MESSAGE.max, t("support.new.errors.message", TICKET_MESSAGE)),
      contact_method: z.enum(CONTACT_METHODS, { error: t("support.new.errors.contact") }),
    })
  );
});

const { handleSubmit, resetForm, values, setFieldValue, setErrors } = useForm({
  validationSchema: schema,
  initialValues: { contact_method: "in_app" as const },
});
const files = ref<File[]>([]);
const filesRef = ref<{ clear: () => void } | null>(null);

const contactMethods = computed(() => CONTACT_METHODS.map((value) => ({ value, title: t(`support.contact.${value}`) })));

/* Category → issue types + related items */

const relatedItems = ref<RelatedItem[]>([]);
const relatedQuery = ref("");
const relatedPending = ref(false);
const relatedError = ref(false);
let relatedToken = 0;

async function fetchRelated() {
  const category = categoryKey.value;
  const token = ++relatedToken;
  if (!category || !needsRef.value) {
    relatedItems.value = [];
    relatedPending.value = false;
    return;
  }
  relatedPending.value = true;
  relatedError.value = false;
  try {
    const items = await props.loadRelated(category, relatedQuery.value);
    if (token !== relatedToken) return;
    // Keep the chosen item listed while a search narrows the rest.
    const chosen = relatedItems.value.find((i) => i.id === String(values.related_id ?? ""));
    relatedItems.value = chosen && !items.some((i) => i.id === chosen.id) ? [chosen, ...items] : items;
  } catch {
    if (token === relatedToken) relatedError.value = true;
  } finally {
    if (token === relatedToken) relatedPending.value = false;
  }
}

watch(
  () => values.category,
  (v) => {
    categoryKey.value = v ? String(v) : "";
    // Issue types and linked items belong to the category.
    if (values.issue_type && !selected.value?.issueTypes.some((i) => i.key === String(values.issue_type))) {
      setFieldValue("issue_type", "", false);
    }
    setFieldValue("related_id", "", false);
    relatedQuery.value = "";
    relatedItems.value = [];
    fetchRelated();
  }
);

let searchTimer: ReturnType<typeof setTimeout> | undefined;
watch(relatedQuery, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(fetchRelated, 350);
});
onBeforeUnmount(() => clearTimeout(searchTimer));

// Preselect the linked category once the list is in (an empty form only).
watch(
  () => [props.open, props.preset, props.categories] as const,
  ([open, preset, list]) => {
    if (open && preset && !values.category && list.some((c) => c.key === preset)) {
      setFieldValue("category", preset, false);
    }
  },
  { immediate: true }
);

// The radio's field unmounts with the closed dialog and vee-validate drops its
// value, so after the first ticket no method was selected (QA 2026-12-10).
// Restore the default on every open unless a kept draft already has one.
watch(
  () => props.open,
  (open) => {
    if (!open) return;
    nextTick(() => {
      if (!CONTACT_METHODS.includes(values.contact_method as (typeof CONTACT_METHODS)[number])) {
        setFieldValue("contact_method", "in_app", false);
      }
    });
  },
  { immediate: true }
);

/* Submit */

const message = ref("");

const onSubmit = handleSubmit(async (v) => {
  message.value = "";
  try {
    const ticket = await props.submit({
      category: v.category,
      issueType: v.issue_type,
      subject: v.subject,
      message: v.message,
      // `related_type` must equal the category's `requires_reference`.
      relatedType: needsRef.value ? selected.value?.requiresReference : null,
      relatedId: needsRef.value ? (v.related_id ?? null) : null,
      contactMethod: v.contact_method,
      files: files.value,
    });
    reset();
    emit("sent", ticket);
    emit("close");
  } catch (e) {
    const err = supportError(e);
    if (err.retryAfter) {
      message.value = retryMessage(err.retryAfter);
      return;
    }
    const f = err.fields;
    setErrors({
      category: f.category,
      issue_type: f.issue_type,
      related_id: f.related_id || f.related_type,
      subject: f.subject,
      message: f.message,
      contact_method: f.contact_method,
    });
    const known = ["category", "issue_type", "related_id", "related_type", "subject", "message", "contact_method"];
    const other = Object.entries(f).find(([k]) => !known.includes(k))?.[1];
    // Field errors show under their fields; anything else goes below the form.
    message.value = other || (Object.keys(f).length ? "" : err.message || t("support.new.error"));
  }
});

function reset() {
  resetForm({ values: { contact_method: "in_app" } });
  files.value = [];
  filesRef.value?.clear();
  message.value = "";
  relatedQuery.value = "";
  relatedItems.value = [];
}

/** Cancel keeps a draft for the next open; only a sent ticket clears the form. */
function close() {
  emit("close");
}
</script>
