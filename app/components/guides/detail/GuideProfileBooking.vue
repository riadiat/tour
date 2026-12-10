<template>
  <div class="rounded-card border border-border bg-surface p-5 shadow-card">
    <h2 class="text-start text-xl font-bold text-fg">{{ t("guides.detail.booking_title") }}</h2>

    <!-- Private-guiding options from `booking.options[]`: what it covers leads
         on the start edge, the whole-group price trails on the end. -->
    <div class="mt-4 flex flex-col gap-2.5">
      <button
        v-for="opt in options"
        :key="opt.id"
        type="button"
        class="flex items-center justify-between gap-3 rounded-control border px-4 py-3 text-start transition"
        :class="
          selected === opt.id
            ? 'border-primary-fill bg-primary/5 ring-1 ring-primary-fill'
            : 'border-border hover:border-primary/40'
        "
        :aria-pressed="selected === opt.id"
        @click="selected = opt.id"
      >
        <span class="flex flex-col">
          <span class="text-sm font-semibold text-fg">{{ opt.label }}</span>
          <span v-if="opt.max_people" class="text-xs text-fg-muted">
            {{ t("guides.detail.max_people", { count: opt.max_people }) }}
          </span>
        </span>
        <span v-if="opt.price != null" class="shrink-0 text-sm font-bold text-fg">{{ priceOf(opt) }}</span>
      </button>
    </div>

    <!-- Direct private booking (POST tours/{id}/bookings with is_private,
         trip_date, guide_id) isn't built into checkout yet, so the action is
         shown as coming soon rather than a button that does nothing. -->
    <button
      type="button"
      disabled
      class="mt-4 w-full cursor-not-allowed rounded-control bg-primary-fill/40 py-3.5 text-sm font-bold text-white"
    >
      {{ t("guides.detail.book_soon") }}
    </button>

    <p class="mt-4 text-center text-xs leading-relaxed text-fg-muted">
      {{ t("guides.detail.price_note") }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { ApiGuideBookingOption } from "~/composables/useGuideProfile";

const props = defineProps<{ options: ApiGuideBookingOption[] }>();

const { t } = useI18n();
const { number } = useMoney();

const selected = ref(props.options[0]?.id ?? null);

function priceOf(opt: ApiGuideBookingOption) {
  const currency = !opt.currency || opt.currency === "SAR" ? t("tours.currency") : opt.currency;
  return `${number(Number(opt.price))} ${currency}`;
}
</script>
