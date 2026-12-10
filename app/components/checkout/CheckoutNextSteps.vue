<template>
  <!-- "Before the trip" checklist. Each row pairs an icon + title + hint on the
       start edge with an action button on the end edge. Rows are data-driven so
       the icon, copy keys, and separators stay in sync. Live actions: map link,
       .ics download, call the guide, and the companions editor
       (PUT tours/bookings/{code}/travelers). -->
  <div v-if="visibleRows.length" class="rounded-panel border border-border bg-surface p-6">
    <h2 class="mb-3 text-xl font-bold text-primary-darkest">{{ t("checkout.confirmed.next.title") }}</h2>

    <ul class="flex flex-col gap-3">
      <li v-for="row in visibleRows" :key="row.key" class="py-2">
        <div class="flex items-center justify-between gap-4">
        <div class="flex min-w-0 items-center gap-3">
          <span
            class="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-primary/5 text-primary-deep"
          >
            <AppIcon :path="row.icon" :size="22" />
          </span>
          <div class="min-w-0">
            <p class="text-ui font-bold text-primary-darkest">
              {{ t(`checkout.confirmed.next.${row.key}_title`) }}
            </p>
            <p class="text-meta text-fg-muted">{{ row.desc }}</p>
          </div>
        </div>

        <button
          type="button"
          class="shrink-0 rounded-xl border border-primary bg-surface px-5 py-[11px] text-sm font-semibold text-primary-deep transition hover:bg-primary/5"
          @click="onAction(row.key)"
        >
          {{ t(`checkout.confirmed.next.${row.key}_cta`) }}
        </button>
        </div>

        <!-- Companions editor: one field per companion (participants − 1). -->
        <form
          v-if="row.key === 'travelers' && editing"
          class="mt-4 flex flex-col gap-3"
          @submit.prevent="onSaveTravelers"
        >
          <input
            v-for="(_, i) in names"
            :key="i"
            v-model="names[i]"
            type="text"
            maxlength="100"
            :placeholder="t('checkout.confirmed.next.travelers_name', { n: i + 1 })"
            :aria-label="t('checkout.confirmed.next.travelers_name', { n: i + 1 })"
            class="w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
          />
          <div class="flex items-center gap-3">
            <button
              type="submit"
              :disabled="saving"
              class="rounded-control bg-primary-fill px-5 py-2 text-sm font-bold text-white transition hover:bg-primary-fill-hover disabled:opacity-60"
            >
              {{ t("checkout.confirmed.next.travelers_save") }}
            </button>
            <span v-if="saveStatus" role="status" class="text-sm" :class="saveStatus === 'saved' ? 'text-primary-deep' : 'text-danger-deep'">
              {{ saveStatus === "saved" ? t("checkout.confirmed.next.travelers_saved") : saveError }}
            </span>
          </div>
        </form>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import {
  mdiMapMarkerOutline,
  mdiCalendarPlusOutline,
  mdiChatOutline,
  mdiAccountMultipleOutline,
} from "@mdi/js";
import type { BookingDetail } from "~/composables/useBooking";

const props = defineProps<{ booking: BookingDetail }>();
const emit = defineEmits<{ updated: [booking: BookingDetail] }>();

const { t } = useI18n();
const { downloadCalendar, setTravelers } = useBooking();

type RowKey = "meeting" | "calendar" | "guide" | "travelers";

// Companions allowed = participants − 1 (the booker isn't counted).
const maxTravelers = computed(() => Math.max(props.booking.participants.total - 1, 0));

// Each row shows only when the booking carries what its action needs:
// meeting → a map link, calendar → a confirmed ticket, guide → a phone (sent
// once paid), travelers → at least one companion seat.
const visibleRows = computed(() => {
  const b = props.booking;
  const mp = b.before_trip?.meeting_point;
  const guide = b.before_trip?.guide;
  const travelers = b.travelers?.filter(Boolean) ?? [];
  return [
    mp?.map_link && { key: "meeting" as RowKey, icon: mdiMapMarkerOutline, desc: mp.name },
    b.ticket && {
      key: "calendar" as RowKey,
      icon: mdiCalendarPlusOutline,
      desc: t("checkout.confirmed.next.calendar_desc"),
    },
    guide?.phone && { key: "guide" as RowKey, icon: mdiChatOutline, desc: guide.name },
    maxTravelers.value > 0 && {
      key: "travelers" as RowKey,
      icon: mdiAccountMultipleOutline,
      desc: travelers.length ? travelers.join("، ") : t("checkout.confirmed.next.travelers_desc"),
    },
  ].filter(Boolean) as { key: RowKey; icon: string; desc: string }[];
});

const editing = ref(false);
const names = ref<string[]>([]);
const saving = ref(false);
const saveStatus = ref<"saved" | "error" | null>(null);
const saveError = ref("");

function openTravelers() {
  const current = props.booking.travelers ?? [];
  names.value = Array.from({ length: maxTravelers.value }, (_, i) => current[i] ?? "");
  saveStatus.value = null;
  editing.value = !editing.value;
}

async function onSaveTravelers() {
  const b = props.booking;
  if (saving.value) return;
  saving.value = true;
  saveStatus.value = null;
  try {
    const updated = await setTravelers(
      b.code,
      names.value.map((n) => n.trim()).filter(Boolean)
    );
    saveStatus.value = "saved";
    emit("updated", updated);
  } catch (e) {
    saveError.value = parseAuthError(e).message ?? t("checkout.confirmed.next.travelers_error");
    saveStatus.value = "error";
  } finally {
    saving.value = false;
  }
}

// Meeting opens the map, calendar downloads the .ics, guide dials the number
// (sent only once paid), travelers opens the companions editor.
function onAction(key: RowKey) {
  const b = props.booking;
  if (key === "meeting") {
    const link = b.before_trip?.meeting_point?.map_link;
    if (link && !import.meta.server) window.open(link, "_blank", "noopener");
  } else if (key === "calendar") {
    downloadCalendar(b.code);
  } else if (key === "guide") {
    const phone = b.before_trip?.guide?.phone;
    if (phone && !import.meta.server) window.open(`tel:${phone}`, "_self");
  } else if (key === "travelers") {
    openTravelers();
  }
}
</script>
