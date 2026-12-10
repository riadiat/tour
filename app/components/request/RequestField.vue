<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-semibold text-fg">{{ label }}</label>

    <!-- Select: value leads on the start edge, our chevron trails on the end. -->
    <div
      v-if="options"
      class="relative flex items-center rounded-control border bg-surface transition focus-within:border-primary focus-within:shadow-focus-teal"
      :class="error ? 'border-danger' : 'border-border'"
    >
      <select
        :id="id"
        v-model="model"
        :data-field="field"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? errorId : undefined"
        class="w-full appearance-none bg-transparent py-3.5 pe-10 ps-4 text-start text-sm outline-none"
        :class="model === '' ? 'text-fg-muted' : 'text-fg'"
      >
        <!-- "Nothing chosen" — selectable for optional fields, a prompt only
             for required ones. -->
        <option v-if="emptyLabel" value="" :disabled="required">{{ emptyLabel }}</option>
        <option v-for="opt in options" :key="opt.value" :value="opt.value" class="text-fg">
          {{ opt.label }}
        </option>
      </select>
      <AppIcon
        :path="mdiChevronDown"
        :size="20"
        class="pointer-events-none absolute end-3 text-fg-muted"
      />
    </div>

    <!-- Free-text field (name, phone). -->
    <input
      v-else
      :id="id"
      v-model="model"
      :data-field="field"
      :type="type ?? 'text'"
      :inputmode="inputmode"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      :min="min"
      :max="max"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? errorId : undefined"
      class="rounded-control border bg-surface px-4 py-3.5 text-start text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
      :class="error ? 'border-danger' : 'border-border'"
      @blur="emit('blur')"
    />

    <p v-if="error" :id="errorId" class="text-xs text-danger-deep">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown } from "@mdi/js";
import type { RequestOption } from "~/composables/useTripRequest";

defineProps<{
  label: string;
  /** Present → renders a <select>; absent → a free-text <input>. */
  options?: RequestOption[];
  type?: string;
  inputmode?: "text" | "tel" | "numeric";
  autocomplete?: string;
  placeholder?: string;
  /** Date inputs: earliest / latest allowed day ("YYYY-MM-DD"). */
  min?: string;
  max?: string;
  /** Form field name: the scroll / focus target when it's the first error. */
  field?: string;
  /** Validation message shown under the field (and marks it invalid). */
  error?: string | null;
  /** Select only: label of the empty ("nothing chosen") option. */
  emptyLabel?: string;
  /** Select only: the empty option is just a prompt, not a choice. */
  required?: boolean;
}>();
const emit = defineEmits<{ blur: [] }>();

// Bound to numeric (head-counts, budget) or string (select ids, text) values;
// "" means nothing chosen yet.
const model = defineModel<string | number>({ required: true });
const id = useId();
const errorId = `${id}-error`;
</script>
