<template>
  <!-- Bell + dropdown of the account's notifications (useNotifications).
       Shared by the guide and company topbars; each passes its own button look. -->
  <div ref="rootRef" class="relative">
    <button
      type="button"
      :aria-label="label"
      :aria-expanded="open"
      aria-haspopup="true"
      class="relative grid place-items-center rounded-full transition"
      :class="buttonClass"
      @click="toggle"
    >
      <AppIcon :path="mdiBellOutline" :size="20" />
      <!-- Only when the API reported unread notifications. -->
      <span v-if="unreadCount" class="absolute end-1.5 top-1.5 size-2 rounded-full ring-2 ring-surface" :class="dotClass" />
      <span v-if="unreadCount" class="sr-only">{{ t("guide.alerts.unread_count", { n: unreadCount }) }}</span>
    </button>

    <div
      v-if="open"
      class="absolute end-0 top-full z-50 mt-2 flex max-h-[70vh] w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-surface border border-border bg-surface shadow-dropdown"
    >
      <div class="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <p class="font-bold text-fg">{{ t("guide.alerts.title") }}</p>
        <button
          v-if="unreadCount"
          type="button"
          class="text-xs font-semibold text-primary-deep hover:underline"
          @click="markAllRead"
        >
          {{ t("guide.alerts.mark_all") }}
        </button>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto">
        <p v-if="pending && !loaded" class="px-4 py-8 text-center text-sm text-fg-muted">
          {{ t("guide.loading") }}
        </p>
        <p v-else-if="error && !loaded" class="px-4 py-8 text-center text-sm text-fg-muted" role="alert">
          {{ t("guide.alerts.load_error") }}
        </p>
        <p v-else-if="!items.length" class="px-4 py-8 text-center text-sm text-fg-muted">
          {{ t("guide.alerts.empty") }}
        </p>
        <ul v-else class="divide-y divide-border">
          <li v-for="n in items" :key="n.id">
            <button
              type="button"
              class="flex w-full items-start gap-3 px-4 py-3 text-start transition hover:bg-bg"
              :class="n.read ? '' : 'bg-primary/5'"
              @click="openNotification(n)"
            >
              <span
                class="mt-1.5 size-2 shrink-0 rounded-full"
                :class="n.read ? 'bg-transparent' : 'bg-accent'"
                :aria-label="n.read ? undefined : t('guide.alerts.unread')"
              />
              <span class="flex min-w-0 flex-col gap-0.5">
                <span v-if="n.title" class="text-sm font-semibold text-fg">{{ n.title }}</span>
                <span v-if="n.message" class="text-sm text-fg-muted">{{ n.message }}</span>
                <span v-if="n.createdAt" class="text-xs text-fg-muted">{{ when(n.createdAt) }}</span>
              </span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiBellOutline } from "@mdi/js";
import type { AppNotification } from "~/composables/useNotifications";

const props = withDefaults(
  defineProps<{
    /** Accessible name of the bell button. */
    label: string;
    /** Help page that opens support tickets (`?thread=<id>`), e.g. `/guide/help`. */
    helpPath: string;
    buttonClass?: string;
    dotClass?: string;
  }>(),
  {
    buttonClass: "size-10 border border-border bg-bg text-fg-muted hover:text-primary-deep",
    dotClass: "bg-accent",
  }
);
/** `open` lets a topbar close its other menus when this one opens. */
const emit = defineEmits<{ open: [] }>();

const { t, locale } = useI18n();
const localePath = useLocalePath();
const route = useRoute();

const { items, unreadCount, loaded, pending, error, reload, markRead, markAllRead } = useNotifications();

const open = ref(false);
const rootRef = ref<HTMLElement | null>(null);

function toggle() {
  open.value = !open.value;
  if (open.value) {
    reload();
    emit("open");
  }
}

/**
 * Where a notification leads: support tickets open the conversation on the
 * help page; offer-cycle pushes (2026-12-10 §7) open their screen under the
 * same dashboard (`/guide` or `/company`, taken from `helpPath`).
 */
function targetOf(n: AppNotification) {
  if (n.ticketId) return { path: localePath(props.helpPath), query: { thread: n.ticketId } };
  const base = props.helpPath.replace(/\/help\/?$/, "");
  const guide = base === "/guide";
  switch (n.type) {
    case "tour_custom_booking":
      return { path: localePath(`${base}/custom-bookings${n.code ? `/${encodeURIComponent(n.code)}` : ""}`) };
    case "tour_trip_offer_accepted":
      return guide ? { path: localePath("/guide/requests"), query: { status: "accepted" } } : { path: localePath(`${base}/custom-bookings`) };
    case "tour_trip_offer_declined":
      return guide ? { path: localePath("/guide/requests"), query: { status: "declined" } } : { path: localePath(`${base}/offers`) };
    case "tour_license_renewal":
    case "tour_license_expiring":
      return { path: localePath(guide ? "/guide/account" : `${base}/settings`) };
    default:
      return null;
  }
}

function openNotification(n: AppNotification) {
  markRead(n.id);
  const target = targetOf(n);
  if (!target) return;
  open.value = false;
  navigateTo(target);
}

const when = (value: string) =>
  formatDisplayDate(value.replace(" ", "T"), locale.value, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function onPointerDown(e: PointerEvent) {
  if (open.value && rootRef.value && !rootRef.value.contains(e.target as Node)) open.value = false;
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") open.value = false;
}
onMounted(() => {
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("keydown", onKeydown);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  document.removeEventListener("keydown", onKeydown);
});
watch(
  () => route.fullPath,
  () => (open.value = false)
);

defineExpose({ close: () => (open.value = false) });
</script>
