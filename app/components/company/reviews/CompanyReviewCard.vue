<template>
  <article class="flex flex-col gap-3 rounded-card border border-border bg-surface p-5">
    <!-- Reviewer on the start edge, stars on the end. -->
    <header class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <CompanyAvatar :name="review.name" :src="review.avatar" />
        <div class="min-w-0">
          <p class="text-ui font-bold text-fg">{{ review.name || t("company.reviews.anonymous") }}</p>
          <p v-if="review.meta" class="text-xs text-fg-muted">{{ review.meta }}</p>
        </div>
      </div>
      <CompanyStars :value="review.rating" />
    </header>

    <p v-if="review.text" class="text-sm leading-relaxed text-fg">{{ review.text }}</p>

    <div v-if="review.reply && !editing" class="rounded-xl bg-primary/10 px-4 py-3">
      <!-- Author on the start edge, edit on the end. -->
      <div class="flex items-center justify-between gap-3">
        <p class="text-meta font-bold text-primary-deep">{{ t("company.reviews.reply_by", { name: companyName || t("company.reviews.you") }) }}</p>
        <button type="button" class="text-xs font-semibold text-primary-deep hover:underline" @click="startEdit">
          {{ t("company.reviews.edit_reply") }}
        </button>
      </div>
      <p class="mt-1 text-meta text-fg">{{ review.reply }}</p>
    </div>

    <!-- Reply box on the start edge, send on the end. -->
    <form v-else class="flex flex-col gap-2" @submit.prevent="send">
      <div class="flex items-center gap-2">
        <label class="min-w-0 flex-1">
          <span class="sr-only">{{ t("company.reviews.reply_label", { name: review.name }) }}</span>
          <input
            v-model="text"
            type="text"
            maxlength="1000"
            :placeholder="t('company.reviews.reply_placeholder', { name: firstName })"
            class="w-full rounded-tile border border-border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
          />
        </label>
        <CompanyButton type="submit" :disabled="sending || text.trim().length < 2">
          {{ sending ? t("company.reviews.sending") : t("company.reviews.reply") }}
        </CompanyButton>
        <CompanyButton v-if="editing" variant="outline" :disabled="sending" @click="editing = false">
          {{ t("company.reviews.cancel_edit") }}
        </CompanyButton>
      </div>
      <p v-if="message" class="text-meta" :class="message.ok ? 'text-success-deep' : 'text-danger-deep'" :role="message.ok ? 'status' : 'alert'">
        {{ message.text }}
      </p>
    </form>
  </article>
</template>

<script setup lang="ts">
import type { CompanyReview } from "~/composables/useCompanyReviews";

const props = defineProps<{
  review: CompanyReview;
  companyName?: string;
  sending?: boolean;
  /** Resolves with `null` on success, or the error message to show. */
  submit: (id: string, text: string) => Promise<string | null>;
}>();

const { t } = useI18n();
const text = ref("");
/** Re-writing an existing reply (the new one replaces it). */
const editing = ref(false);

function startEdit() {
  text.value = props.review.reply;
  message.value = null;
  editing.value = true;
}
const message = ref<{ ok: boolean; text: string } | null>(null);
const firstName = computed(() => props.review.name.split(" ")[0] ?? "");

async function send() {
  const body = text.value.trim();
  if (body.length < 2) return;
  message.value = null;
  const error = await props.submit(props.review.id, body);
  if (!error) {
    text.value = "";
    editing.value = false;
  } else message.value = { ok: false, text: error };
}
</script>
