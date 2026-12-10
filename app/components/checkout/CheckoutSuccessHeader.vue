<template>
  <!-- Centered success hero: a teal check medallion, the confirmation headline,
       and a reassurance line ("…see you Saturday 👋", from the trip date).
       A booking still waiting for its payment gets a pending variant. -->
  <div class="flex flex-col items-center gap-2.5 pb-6 pt-8 text-center">
    <span
      class="flex h-20 w-20 items-center justify-center rounded-full"
      :class="pending ? 'bg-warning/10 text-warning-deep' : 'bg-primary/10 text-primary-deep'"
    >
      <AppIcon :path="pending ? mdiClockOutline : mdiCheck" :size="40" />
    </span>
    <h1 class="text-3xl font-bold text-primary-darkest sm:text-4xl">
      {{ pending ? t("checkout.confirmed.pending_title") : t("checkout.confirmed.title") }}
    </h1>
    <p class="max-w-xl text-base text-fg-muted">{{ subtitle }}</p>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiClockOutline } from "@mdi/js";
import type { BookingDetail } from "~/composables/useBooking";

const props = defineProps<{ booking: BookingDetail }>();

const { t, locale } = useI18n();

const pending = computed(() => props.booking.status?.value === "pending_payment");

const subtitle = computed(() => {
  if (pending.value) return t("checkout.confirmed.pending_subtitle");
  const day = formatDisplayDate(props.booking.starts_at ?? props.booking.trip_date, locale.value, {
    weekday: "long",
  });
  return day
    ? t("checkout.confirmed.subtitle", { day })
    : t("checkout.confirmed.subtitle_no_day");
});
</script>
