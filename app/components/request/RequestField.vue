<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-semibold text-fg">{{ label }}</label>

    <!-- Select: value leads on the start edge, our chevron trails on the end. -->
    <div
      v-if="options"
      class="relative flex items-center rounded-control border border-border bg-surface transition focus-within:border-primary focus-within:shadow-focus-teal"
    >
      <select
        :id="id"
        v-model="model"
        class="w-full appearance-none bg-transparent py-3.5 pe-10 ps-4 text-start text-sm text-fg outline-none"
      >
        <option v-for="opt in options" :key="opt.value" :value="opt.value">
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
      :type="type ?? 'text'"
      :inputmode="inputmode"
      :placeholder="placeholder"
      class="rounded-control border border-border bg-surface px-4 py-3.5 text-start text-sm text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal"
    />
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
  placeholder?: string;
}>();

// Bound to numeric (head-counts, budget) or string (select ids, text) values.
const model = defineModel<string | number>({ required: true });
const id = useId();
</script>
