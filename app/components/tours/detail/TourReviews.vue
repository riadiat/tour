<template>
  <section id="tour-reviews" class="scroll-mt-24">
    <h2 class="text-2xl font-bold text-fg md:text-3xl">
      {{ t("tours.detail.reviews_title") }}
    </h2>

    <!-- Review cards lead on the start edge; the score summary trails on the
         end edge (left in RTL). -->
    <div class="mt-5 flex flex-col gap-5 lg:flex-row-reverse lg:items-stretch">
      <!-- Summary -->
      <div
        class="flex flex-row items-center justify-center gap-4 rounded-card bg-primary/5 p-6 text-center lg:w-56 lg:shrink-0 lg:flex-col lg:gap-1"
      >
        <span class="text-4xl font-bold text-primary-deep">{{ reviews.average.toFixed(1) }}</span>
        <div>
          <div class="flex justify-center gap-0.5">
            <AppIcon
              v-for="i in 5"
              :key="i"
              :path="i <= Math.round(reviews.average) ? mdiStar : mdiStarOutline"
              :size="16"
              class="text-warning"
            />
          </div>
          <p class="mt-1 text-xs text-fg-muted">
            {{ t("tours.detail.reviews_out_of", { count: reviews.count }) }}
          </p>
        </div>
      </div>

      <!-- Individual reviews -->
      <ul class="grid min-w-0 flex-1 grid-cols-1 gap-5 sm:grid-cols-2">
        <li
          v-for="(review, i) in reviews.items"
          :key="i"
          class="flex flex-col gap-3 rounded-card border border-border bg-surface p-5 text-start"
        >
          <div class="flex gap-0.5">
            <AppIcon
              v-for="s in 5"
              :key="s"
              :path="s <= review.rating ? mdiStar : mdiStarOutline"
              :size="15"
              class="text-warning"
            />
          </div>
          <p class="flex-1 text-ui leading-[1.7] text-fg">{{ review.text }}</p>
          <p class="text-meta font-semibold text-fg-muted">{{ review.name }} · {{ review.date }}</p>
        </li>
      </ul>
    </div>

    <!-- Rate the service (POST tours/{id}/reviews). Signed-in users get the
         form; the API decides eligibility (paid booking, tour started) and we
         surface its message. Guests get a sign-in prompt. -->
    <div class="mt-6 rounded-card border border-border bg-surface p-5 text-start">
      <h3 class="text-lg font-bold text-fg">{{ t("tours.detail.review_form.title") }}</h3>

      <form v-if="isAuthenticated" class="mt-4 flex flex-col gap-4" @submit.prevent="onSubmit">
        <div
          class="flex gap-1"
          role="radiogroup"
          :aria-label="t('tours.detail.review_form.rating')"
        >
          <button
            v-for="i in 5"
            :key="i"
            type="button"
            role="radio"
            :aria-checked="rating === i"
            :aria-label="t('tours.detail.review_form.stars', { count: i })"
            class="rounded-control p-0.5 text-warning transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
            @click="rating = i"
          >
            <AppIcon :path="i <= rating ? mdiStar : mdiStarOutline" :size="28" />
          </button>
        </div>

        <textarea
          v-model="comment"
          rows="3"
          maxlength="1000"
          :placeholder="t('tours.detail.review_form.comment')"
          :aria-label="t('tours.detail.review_form.comment')"
          class="w-full rounded-control border border-border bg-bg px-4 py-3 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary-fill"
        />

        <p v-if="error" class="text-sm text-danger-deep" role="alert">
          {{ error === "generic" ? t("tours.detail.review_form.error") : error }}
        </p>
        <p v-else-if="success" class="text-sm text-success-deep" role="status">
          {{ t("tours.detail.review_form.success") }}
        </p>

        <button
          type="submit"
          :disabled="!rating || pending"
          class="self-start rounded-control bg-primary-fill px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-fill/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {{ pending ? t("tours.detail.review_form.sending") : t("tours.detail.review_form.submit") }}
        </button>
      </form>

      <p v-else class="mt-2 text-sm text-fg-muted">
        {{ t("tours.detail.review_form.login_hint") }}
        <NuxtLink :to="localePath('/login')" class="font-semibold text-primary-deep hover:underline">
          {{ t("actions.login") }}
        </NuxtLink>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiStar, mdiStarOutline } from "@mdi/js";
import type { TourDetail } from "~/composables/useTourDetail";

const props = defineProps<{ tourId: string; reviews: TourDetail["reviews"] }>();

const { t } = useI18n();
const localePath = useLocalePath();
const { isAuthenticated } = useAuth();
const { submit, pending, error, success } = useTourReview(props.tourId);

const rating = ref(0);
const comment = ref("");

async function onSubmit() {
  if (!rating.value) return;
  const ok = await submit({ rating: rating.value, comment: comment.value.trim() });
  if (ok) comment.value = "";
}
</script>
