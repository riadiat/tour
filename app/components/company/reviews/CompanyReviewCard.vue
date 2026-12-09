<template>
  <article class="flex flex-col gap-3 rounded-card border border-border bg-surface p-5">
    <!-- Reviewer on the start edge, stars on the end. -->
    <header class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <CompanyAvatar :name="review.name" :src="review.avatar" />
        <div class="min-w-0">
          <p class="text-[15px] font-bold text-fg">{{ review.name || t("company.reviews.anonymous") }}</p>
          <p v-if="review.meta" class="text-xs text-fg-muted">{{ review.meta }}</p>
        </div>
      </div>
      <CompanyStars :value="review.rating" />
    </header>

    <p v-if="review.text" class="text-sm leading-relaxed text-fg">{{ review.text }}</p>

    <div v-if="review.reply" class="rounded-[12px] bg-primary/10 px-4 py-3">
      <p class="text-[13px] font-bold text-primary-deep">{{ t("company.reviews.reply_by", { name: companyName || t("company.reviews.you") }) }}</p>
      <p class="mt-1 text-[13px] text-fg">{{ review.reply }}</p>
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
            class="w-full rounded-[10px] border border-border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
          />
        </label>
        <CompanyButton type="submit" :disabled="sending || !text.trim()">
          {{ sending ? t("company.reviews.sending") : t("company.reviews.reply") }}
        </CompanyButton>
      </div>
      <p v-if="message" class="text-[13px]" :class="message.ok ? 'text-success' : 'text-danger'" :role="message.ok ? 'status' : 'alert'">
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
  submit: (id: string, text: string) => Promise<"ok" | "unavailable" | "error">;
}>();

const { t } = useI18n();
const text = ref("");
const message = ref<{ ok: boolean; text: string } | null>(null);
const firstName = computed(() => props.review.name.split(" ")[0] ?? "");

async function send() {
  const body = text.value.trim();
  if (!body) return;
  message.value = null;
  const result = await props.submit(props.review.id, body);
  if (result === "ok") text.value = "";
  else message.value = { ok: false, text: t(`company.reviews.reply_${result}`) };
}
</script>
