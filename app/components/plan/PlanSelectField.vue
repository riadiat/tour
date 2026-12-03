<template>
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-semibold text-fg">{{ label }}</label>

    <!-- A native <select> for accessibility, dressed to match the design: a
         fixed leading icon on the start edge, our own chevron on the end. -->
    <div
      class="relative flex items-center rounded-control border border-border bg-surface transition focus-within:border-primary focus-within:shadow-focus-teal"
    >
      <AppIcon
        :path="icon"
        :size="18"
        class="pointer-events-none absolute start-3 text-fg-subtle"
      />
      <select
        :id="id"
        v-model="model"
        class="w-full appearance-none bg-transparent py-3 pe-10 ps-10 text-start text-sm text-fg outline-none"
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
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown } from "@mdi/js";
import type { PlanOption } from "~/composables/usePlanner";

defineProps<{
  label: string;
  icon: string;
  options: PlanOption[];
}>();

const model = defineModel<string>({ required: true });
const id = useId();
</script>
