<template>
  <div ref="root" class="flex flex-col gap-2" @focusout="onFocusOut">
    <!-- Chosen values first, each removable. -->
    <ul v-if="selected.length" class="flex flex-wrap gap-2" :aria-label="selectedLabel">
      <li
        v-for="opt in selected"
        :key="opt.value"
        class="inline-flex items-center gap-1 rounded-full bg-primary/10 py-1 pe-1 ps-3 text-sm font-semibold text-primary-deep"
      >
        {{ opt.label }}
        <button
          type="button"
          class="grid size-6 place-items-center rounded-full transition hover:bg-primary/20 relative before:absolute before:-inset-2.5 before:content-['']"
          :aria-label="t('auth.multi.remove', { name: opt.label })"
          @click="toggle(opt.value)"
        >
          <AppIcon :path="mdiClose" :size="14" />
        </button>
      </li>
    </ul>

    <div class="relative">
      <AppIcon :path="mdiMagnify" :size="18" class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
      <input
        :id="id"
        v-model="query"
        type="text"
        role="combobox"
        autocomplete="off"
        :aria-expanded="open"
        :aria-controls="listId"
        :aria-activedescendant="open && filtered[active] ? `${listId}-${active}` : undefined"
        :aria-invalid="invalid || undefined"
        :placeholder="placeholder"
        class="auth-control ps-10"
        :class="invalid && 'is-error'"
        @focus="open = true"
        @input="open = true; active = 0"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="pickActive"
        @keydown.esc="open = false"
      />
    </div>

    <ul
      v-show="open"
      :id="listId"
      role="listbox"
      aria-multiselectable="true"
      class="max-h-60 overflow-y-auto rounded-xl border border-ink-divider bg-white p-1 shadow-dropdown"
    >
      <li
        v-for="(opt, i) in filtered"
        :id="`${listId}-${i}`"
        :key="opt.value"
        role="option"
        :aria-selected="isSelected(opt.value)"
        class="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink"
        :class="i === active && 'bg-ink-wash'"
        @mousedown.prevent
        @mouseenter="active = i"
        @click="toggle(opt.value)"
      >
        <span
          class="grid size-[18px] shrink-0 place-items-center rounded border"
          :class="isSelected(opt.value) ? 'border-primary-fill bg-primary-fill text-white' : 'border-ink-line bg-white'"
          aria-hidden="true"
        >
          <AppIcon v-if="isSelected(opt.value)" :path="mdiCheck" :size="14" />
        </span>
        {{ opt.label }}
      </li>
      <li v-if="!filtered.length" class="px-3 py-2 text-sm text-ink-muted">{{ t("auth.multi.no_match") }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
// Searchable multi-select for long option lists (e.g. ~120 destination
// cities): type to filter, pick with click / Enter, remove from the chips.
// Matching ignores Arabic spelling variants and diacritics (placeKey).
import { mdiCheck, mdiClose, mdiMagnify } from "@mdi/js";
import { placeKey } from "~/composables/useAuthApi";
import type { Option } from "~/types";

const props = defineProps<{
  options: readonly Option[];
  modelValue: string[];
  id?: string;
  placeholder?: string;
  invalid?: boolean;
  /** Accessible name of the chosen-values list. */
  selectedLabel?: string;
}>();
const emit = defineEmits<{ "update:modelValue": [string[]] }>();

const { t } = useI18n();
const listId = useId();
const root = ref<HTMLElement | null>(null);
const query = ref("");
const open = ref(false);
const active = ref(0);

const selected = computed(() =>
  props.modelValue.map((v) => props.options.find((o) => o.value === v)).filter((o): o is Option => !!o)
);

const filtered = computed(() => {
  const q = placeKey(query.value);
  return q ? props.options.filter((o) => placeKey(o.label).includes(q)) : props.options;
});

const isSelected = (value: string) => props.modelValue.includes(value);

function toggle(value: string) {
  emit(
    "update:modelValue",
    isSelected(value) ? props.modelValue.filter((v) => v !== value) : [...props.modelValue, value]
  );
}

function move(step: number) {
  open.value = true;
  const n = filtered.value.length;
  if (n) active.value = (active.value + step + n) % n;
}

function pickActive() {
  const opt = filtered.value[active.value];
  if (!open.value || !opt) return;
  toggle(opt.value);
  query.value = "";
  active.value = 0;
}

// Close once focus leaves the whole control (not when moving inside it).
function onFocusOut(e: FocusEvent) {
  if (!root.value?.contains(e.relatedTarget as Node | null)) open.value = false;
}
</script>
