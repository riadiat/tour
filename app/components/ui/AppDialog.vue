<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-[60] flex items-end justify-center bg-[rgb(6_36_27/0.55)] p-0 sm:items-center sm:p-4"
        @click.self="close"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          class="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-card bg-surface shadow-dropdown outline-none sm:rounded-card"
          :class="widthClass"
        >
          <!-- Title leads on the start edge; the close button trails on the end. -->
          <header class="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
            <h2 :id="titleId" class="min-w-0 text-lg font-bold text-fg">{{ title }}</h2>
            <button
              type="button"
              class="-me-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-full text-fg-muted transition hover:bg-bg hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
              :aria-label="t('common.close')"
              @click="close"
            >
              <AppIcon :path="mdiClose" :size="20" />
            </button>
          </header>

          <div class="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            <slot />
          </div>

          <footer v-if="$slots.footer" class="flex flex-wrap items-center gap-2 border-t border-border px-5 py-4 sm:px-6">
            <slot name="footer" />
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// Modal dialog: teleported overlay, Escape / backdrop to close, focus moved
// into the panel on open and returned to the opener on close. A bottom sheet
// on phones, a centered card from `sm` up.
import { mdiClose } from "@mdi/js";

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    size?: "sm" | "md";
  }>(),
  { size: "md" }
);

const emit = defineEmits<{ close: [] }>();

const { t } = useI18n();
const titleId = useId();
const panel = ref<HTMLElement | null>(null);
let opener: HTMLElement | null = null;

const widthClass = computed(() => (props.size === "sm" ? "sm:max-w-md" : "sm:max-w-2xl"));

function close() {
  emit("close");
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") return close();
  // aria-modal promises the rest of the page is inert: keep Tab cycling
  // inside the panel instead of escaping to the page underneath.
  if (e.key !== "Tab" || !panel.value) return;
  const items = [...panel.value.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => el.offsetParent !== null
  );
  if (!items.length) return e.preventDefault();
  const first = items[0]!;
  const last = items[items.length - 1]!;
  const active = document.activeElement;
  if (e.shiftKey && (active === first || active === panel.value)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (!import.meta.client) return;
    if (isOpen) {
      opener = document.activeElement as HTMLElement | null;
      document.documentElement.style.overflow = "hidden";
      window.addEventListener("keydown", onKeydown);
      nextTick(() => panel.value?.focus());
    } else {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKeydown);
      opener?.focus();
      opener = null;
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  if (!import.meta.client) return;
  window.removeEventListener("keydown", onKeydown);
  if (props.open) document.documentElement.style.overflow = "";
});
</script>
