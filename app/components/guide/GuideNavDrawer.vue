<template>
  <!--
    Off-canvas copy of the guide nav for screens below `lg`, where the sidebar
    is hidden. Opened by the ☰ button in GuideTopbar (shared `useGuideNav()`
    state). The panel sits on the start edge: right in Arabic, left in English.
  -->
  <Teleport to="body">
    <Transition name="gnav">
      <div v-if="open" class="fixed inset-0 z-[60] lg:hidden">
        <div class="absolute inset-0 bg-black/40" aria-hidden="true" @click="close" />

        <div
          id="guide-nav-drawer"
          ref="panelRef"
          role="dialog"
          aria-modal="true"
          :aria-label="t('guide.nav.menu_title')"
          tabindex="-1"
          class="gnav-panel absolute inset-y-0 start-0 flex w-[min(20rem,85vw)] flex-col gap-3 overflow-y-auto bg-bg p-4 shadow-dropdown outline-none"
          @keydown="onKeydown"
          @click="onPanelClick"
        >
          <div class="flex items-center justify-between gap-3">
            <span
              v-if="user.availability"
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold"
              :class="user.available ? 'bg-primary/10 text-primary-deep' : 'bg-surface-muted text-fg-muted'"
            >
              <span class="size-2 rounded-full" :class="user.available ? 'bg-primary' : 'bg-fg-subtle'" />
              {{ user.availability }}
            </span>
            <button
              type="button"
              :aria-label="t('guide.nav.close_menu')"
              class="ms-auto grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-fg-muted transition hover:text-primary-deep"
              @click="close"
            >
              <AppIcon :path="mdiClose" :size="20" />
            </button>
          </div>

          <GuideSidebar :nav="nav" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { mdiClose } from "@mdi/js";
import type { GuideNavItem, GuideUser } from "~/composables/useGuideDashboard";

defineProps<{ nav: GuideNavItem[]; user: GuideUser }>();

const { t } = useI18n();
const route = useRoute();
const { open, close } = useGuideNav();
const panelRef = ref<HTMLElement | null>(null);

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

function focusables() {
  return Array.from(panelRef.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
}

// Esc closes; Tab / Shift+Tab cycle inside the panel (focus trap).
function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") {
    e.preventDefault();
    close();
    return;
  }
  if (e.key !== "Tab") return;
  const items = focusables();
  if (!items.length) return e.preventDefault();
  const first = items[0]!;
  const last = items[items.length - 1]!;
  const active = document.activeElement;
  if (e.shiftKey && (active === first || active === panelRef.value)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}

// A link to the page already shown doesn't change the route: close anyway.
function onPanelClick(e: MouseEvent) {
  if ((e.target as HTMLElement | null)?.closest("a[href]")) close();
}

// Lock the page behind the drawer; move focus in, and back to ☰ on close.
watch(open, async (isOpen) => {
  if (!import.meta.client) return;
  document.documentElement.style.overflow = isOpen ? "hidden" : "";
  if (isOpen) {
    await nextTick();
    (focusables()[0] ?? panelRef.value)?.focus();
  } else {
    document.getElementById("guide-nav-toggle")?.focus();
  }
});

watch(() => route.fullPath, close);

// Growing past `lg` hides the drawer (the sidebar is back): release the lock.
let mq: MediaQueryList | null = null;
const onMq = (e: MediaQueryListEvent) => e.matches && close();
onMounted(() => {
  mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", onMq);
});
onBeforeUnmount(() => {
  mq?.removeEventListener("change", onMq);
  close();
  document.documentElement.style.overflow = "";
});
</script>

<style scoped>
.gnav-enter-active,
.gnav-leave-active {
  transition: opacity 0.2s ease;
}
.gnav-enter-active .gnav-panel,
.gnav-leave-active .gnav-panel {
  transition: transform 0.2s ease;
}
.gnav-enter-from,
.gnav-leave-to {
  opacity: 0;
}
/* Slide in from the start edge: left in LTR, right in RTL. */
.gnav-enter-from .gnav-panel,
.gnav-leave-to .gnav-panel {
  transform: translateX(-100%);
}
[dir="rtl"] .gnav-enter-from .gnav-panel,
[dir="rtl"] .gnav-leave-to .gnav-panel {
  transform: translateX(100%);
}
@media (prefers-reduced-motion: reduce) {
  .gnav-enter-active,
  .gnav-leave-active,
  .gnav-enter-active .gnav-panel,
  .gnav-leave-active .gnav-panel {
    transition: none;
  }
}
</style>
