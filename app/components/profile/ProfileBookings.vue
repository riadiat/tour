<template>
  <section class="rounded-panel border border-border bg-surface p-5 sm:p-6">
    <!-- Title leads on the start (right); tabs sit on the end. -->
    <div class="flex flex-wrap items-center justify-between gap-3 pb-2">
      <h2 class="text-xl font-bold text-primary-darkest">
        {{ t("profile.bookings_title") }}
      </h2>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="(tab, i) in tabs"
          :key="i"
          type="button"
          class="rounded-full px-4 py-2 text-sm transition"
          :class="
            tab.active
              ? 'bg-primary-darkest font-bold text-white'
              : 'bg-bg text-fg hover:bg-border'
          "
          @click="tab.value && emit('select', tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <ul class="divide-y divide-border">
      <li
        v-for="booking in bookings"
        :key="booking.id"
        class="flex items-center gap-3 py-4 sm:gap-4"
      >
        <NuxtImg
          :src="booking.image"
          :alt="booking.title"
          width="96"
          height="72"
          format="webp"
          class="h-16 w-20 shrink-0 rounded-xl object-cover sm:h-[72px] sm:w-24"
        />

        <!-- Title + status + date, right-aligned and free to grow. -->
        <div class="min-w-0 flex-1 text-start">
          <div class="flex flex-wrap items-center gap-2">
            <h3 class="font-bold text-primary-darkest">{{ booking.title }}</h3>
            <span
              class="inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold"
              :class="statusClass(booking.statusTone)"
            >
              {{ booking.status }}
            </span>
          </div>
          <p class="mt-1 text-sm text-fg-muted">{{ booking.meta }}</p>
        </div>

        <!-- Price + action: inline on wide rows, stacked on narrow ones. -->
        <div
          class="flex shrink-0 flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-4"
        >
          <span class="font-bold text-fg">{{ booking.price }}</span>
          <button
            v-if="booking.actionLabel"
            type="button"
            :disabled="busy === booking.id"
            class="whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:opacity-60"
            :class="
              booking.actionPrimary
                ? 'bg-primary-fill font-bold text-white hover:bg-primary-fill-hover'
                : 'border border-primary text-primary-deep hover:bg-primary/10'
            "
            @click="onAction(booking)"
          >
            {{ booking.actionLabel }}
          </button>
        </div>
      </li>
    </ul>

    <p v-if="!bookings.length" class="py-6 text-center text-sm text-fg-muted">
      {{ t("profile.bookings_empty") }}
    </p>

    <p v-if="error" role="alert" class="pt-2 text-sm text-danger-deep">{{ error }}</p>
  </section>
</template>

<script setup lang="ts">
import type { Booking, BookingStatusTone, BookingTab } from "~/composables/useProfile";

defineProps<{ tabs: BookingTab[]; bookings: Booking[] }>();

const emit = defineEmits<{ select: [value: string] }>();

const { t } = useI18n();
const localePath = useLocalePath();
const { resumePayment } = useBooking();

// Row actions from GET tours/my/bookings (`action`):
//  view_ticket      → the booking page (GET tours/bookings/{code})
//  complete_payment → POST tours/bookings/{code}/pay, then the gateway
//  rate             → the tour's reviews section (POST tours/{id}/reviews)
const busy = ref<string | null>(null);
const error = ref<string | null>(null);

async function onAction(b: Booking) {
  error.value = null;
  if (b.action === "view_ticket") {
    await navigateTo(localePath(`/checkout/confirmed?code=${b.id}`));
  } else if (b.action === "rate" && b.tourId) {
    await navigateTo(localePath(`/tours/${b.tourId}`) + "#tour-reviews");
  } else if (b.action === "complete_payment") {
    busy.value = b.id;
    try {
      await resumePayment(b.id);
    } catch (e) {
      error.value = parseAuthError(e).message ?? t("checkout.summary.pay_error");
    } finally {
      busy.value = null;
    }
  }
}

function statusClass(tone: BookingStatusTone) {
  return {
    confirmed: "bg-primary/10 text-primary-deep",
    pending: "bg-accent/10 text-accent-deep",
    neutral: "bg-bg text-fg-muted",
  }[tone];
}
</script>
