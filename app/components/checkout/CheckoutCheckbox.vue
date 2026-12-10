<template>
  <!-- Reusable square checkbox (consents + gift toggle). The native input is
       visually hidden; the styled box mirrors its state via `peer-checked`.
       Box sits on the start edge (right in RTL), label flows after it. -->
  <label class="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-fg">
    <input
      type="checkbox"
      class="peer sr-only"
      :checked="modelValue"
      @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
    />
    <span
      class="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border border-border text-white transition peer-checked:border-primary-fill peer-checked:bg-primary-fill peer-focus-visible:shadow-focus-teal"
    >
      <AppIcon v-show="modelValue" :path="mdiCheck" :size="12" />
    </span>
    <span><slot /></span>
  </label>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ "update:modelValue": [boolean] }>();
</script>
