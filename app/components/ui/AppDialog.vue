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
              class="-me-1.5 grid size-9 shrink-0 place-items-center rounded-full text-fg-muted transition hover:bg-bg hover:text-fg"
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

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") close();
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
