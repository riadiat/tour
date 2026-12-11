<template>
  <Teleport to="body">
    <!-- Click-away layer: clear on desktop, a dim overlay behind the bottom
         sheet on phones. -->
    <Transition
      enter-active-class="transition duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="panelOpen"
        class="fixed inset-0 z-[79] bg-[rgb(6_36_27/0.45)] sm:bg-transparent"
        aria-hidden="true"
        @click="close"
      />
    </Transition>

    <Transition
      enter-active-class="transition duration-200 ease-state"
      enter-from-class="translate-y-full opacity-0 sm:translate-y-4"
      leave-active-class="transition duration-150"
      leave-to-class="translate-y-full opacity-0 sm:translate-y-4"
    >
      <div
        v-if="panelOpen"
        id="a11y-panel"
        ref="panel"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        tabindex="-1"
        class="fixed inset-x-0 bottom-0 z-[80] flex max-h-[92dvh] flex-col overflow-hidden rounded-t-card border border-border bg-surface text-fg shadow-dropdown outline-none sm:inset-x-auto sm:bottom-24 sm:end-7 sm:max-h-[calc(100dvh-8rem)] sm:w-[26rem] sm:rounded-card"
      >
        <!-- Header: title (and the "on" badge) on the start edge, reset and
             close on the end edge. -->
        <header class="flex items-center gap-3 border-b border-border px-4 py-3">
          <span class="grid size-10 shrink-0 place-items-center rounded-tile bg-primary/10 text-primary-deep">
            <AppIcon :path="mdiHumanHandsup" :size="22" />
          </span>
          <div class="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
            <h2 :id="titleId" class="text-lead font-bold text-fg">{{ t("accessibility.title") }}</h2>
            <span
              v-if="isActive"
              class="rounded-full bg-primary-fill px-2.5 py-0.5 text-xs font-bold text-white"
            >
              {{ t("accessibility.active") }}
            </span>
          </div>
          <button
            type="button"
            class="grid size-11 shrink-0 place-items-center rounded-full text-fg-muted transition hover:bg-bg hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
            :aria-label="t('accessibility.reset_all')"
            :title="t('accessibility.reset_all')"
            @click="resetAll"
          >
            <AppIcon :path="mdiReload" :size="20" />
          </button>
          <button
            type="button"
            class="-me-2 grid size-11 shrink-0 place-items-center rounded-full text-fg-muted transition hover:bg-bg hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
            :aria-label="t('common.close')"
            @click="close"
          >
            <AppIcon :path="mdiClose" :size="20" />
          </button>
        </header>

        <div class="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
          <!-- Text size -->
          <section class="rounded-tile bg-surface-muted p-4" :aria-labelledby="`${titleId}-scale`">
            <div class="flex items-center gap-3">
              <span class="grid size-9 shrink-0 place-items-center rounded-surface bg-primary/10 text-primary-deep">
                <AppIcon :path="mdiFormatSize" :size="18" />
              </span>
              <div class="min-w-0 flex-1">
                <h3 :id="`${titleId}-scale`" class="text-sm font-bold text-fg">
                  {{ t("accessibility.font_scale") }}
                </h3>
                <p class="mt-0.5 text-xs text-fg-muted">{{ t("accessibility.font_scale_hint") }}</p>
              </div>
            </div>
            <div class="mt-3 flex items-center gap-2">
              <button
                type="button"
                :class="stepperClass"
                :aria-label="t('accessibility.font_decrease')"
                :aria-disabled="prefs.fontScale <= FONT_SCALE_MIN"
                @click="stepFontScale(-1)"
              >
                <AppIcon :path="mdiMinus" :size="18" />
              </button>
              <output
                class="flex-1 text-center text-base font-bold tabular-nums text-primary-deep"
                aria-live="polite"
              >
                {{ prefs.fontScale }}%
              </output>
              <button
                type="button"
                :class="stepperClass"
                :aria-label="t('accessibility.font_increase')"
                :aria-disabled="prefs.fontScale >= FONT_SCALE_MAX"
                @click="stepFontScale(1)"
              >
                <AppIcon :path="mdiPlus" :size="18" />
              </button>
              <button
                type="button"
                class="min-h-11 rounded-surface px-3 text-sm font-medium text-fg-muted transition hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
                @click="set('fontScale', 100)"
              >
                {{ t("accessibility.reset") }}
              </button>
            </div>
          </section>

          <!-- On/off settings -->
          <div
            v-for="option in options"
            :key="option.key"
            class="flex items-center gap-3 rounded-tile bg-surface-muted p-4"
          >
            <span class="grid size-9 shrink-0 place-items-center rounded-surface bg-primary/10 text-primary-deep">
              <AppIcon :path="option.icon" :size="18" />
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-sm font-bold text-fg">{{ t(`accessibility.${option.label}`) }}</p>
              <p class="mt-0.5 text-xs text-fg-muted">{{ t(`accessibility.${option.label}_hint`) }}</p>
            </div>
            <AppToggle
              :model-value="prefs[option.key]"
              :aria-label="t(`accessibility.${option.label}`)"
              @update:model-value="set(option.key, $event)"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
// The accessibility settings panel (تسهيلات الوصول), opened by
// AccessibilityButton. A floating card above the launcher on desktop, a
// bottom sheet on phones. Escape or a click outside closes it; focus moves in
// on open, stays inside while open, and returns to the launcher on close.
import {
  mdiClose,
  mdiContrastCircle,
  mdiFormatLetterSpacingVariant,
  mdiFormatSize,
  mdiHumanHandsup,
  mdiLinkVariant,
  mdiMinus,
  mdiMotionPauseOutline,
  mdiPlus,
  mdiReload,
} from "@mdi/js";
import { FONT_SCALE_MAX, FONT_SCALE_MIN, type AccessibilityPrefs } from "~/composables/useAccessibility";

type ToggleKey = Exclude<keyof AccessibilityPrefs, "fontScale">;

const { t } = useI18n();
const { prefs, panelOpen, isActive, set, stepFontScale, resetAll } = useAccessibility();
const titleId = useId();
const panel = ref<HTMLElement | null>(null);
let opener: HTMLElement | null = null;

const options: { key: ToggleKey; label: string; icon: string }[] = [
  { key: "highContrast", label: "high_contrast", icon: mdiContrastCircle },
  { key: "readableText", label: "readable_text", icon: mdiFormatLetterSpacingVariant },
  { key: "highlightLinks", label: "highlight_links", icon: mdiLinkVariant },
  { key: "reduceMotion", label: "reduce_motion", icon: mdiMotionPauseOutline },
];

const stepperClass =
  "grid size-11 shrink-0 place-items-center rounded-surface border border-border bg-surface text-fg transition hover:border-primary hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:border-border aria-disabled:hover:text-fg";

function close() {
  panelOpen.value = false;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") return close();
  // aria-modal: keep Tab cycling inside the panel.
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

watch(panelOpen, (isOpen) => {
  if (!import.meta.client) return;
  if (isOpen) {
    opener = document.activeElement as HTMLElement | null;
    window.addEventListener("keydown", onKeydown);
    nextTick(() => panel.value?.focus());
  } else {
    window.removeEventListener("keydown", onKeydown);
    opener?.focus();
    opener = null;
  }
});

// Close on navigation, so the panel doesn't follow the visitor to a new page.
const route = useRoute();
watch(() => route.fullPath, close);

onBeforeUnmount(() => {
  if (!import.meta.client) return;
  window.removeEventListener("keydown", onKeydown);
});
</script>
