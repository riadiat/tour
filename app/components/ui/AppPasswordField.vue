<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-sm font-medium text-fg">
      {{ label }}
    </label>

    <div class="relative">
      <span
        v-if="icon"
        class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-fg-muted"
      >
        <AppIcon :path="icon" :size="20" />
      </span>

      <input
        :id="id"
        v-model="value"
        v-bind="$attrs"
        :type="visible ? 'text' : 'password'"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :aria-invalid="hasError || undefined"
        class="w-full rounded-control border bg-surface px-3.5 py-2.5 pe-10 text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal disabled:cursor-not-allowed disabled:opacity-60"
        :class="[hasError ? 'border-danger' : 'border-border', icon && 'ps-10']"
      />

      <button
        type="button"
        class="absolute inset-y-0 end-0 flex items-center pe-3 text-fg-muted transition hover:text-fg"
        :aria-label="visible ? 'Hide password' : 'Show password'"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        <AppIcon :path="visible ? mdiEyeOffOutline : mdiEyeOutline" :size="20" />
      </button>
    </div>

    <p v-if="hasError" class="text-xs text-danger-deep">{{ errorMessage }}</p>
    <p v-else-if="hint" class="text-xs text-fg-muted">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { useField } from "vee-validate";
import { mdiEyeOutline, mdiEyeOffOutline } from "@mdi/js";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    name: string;
    label?: string;
    placeholder?: string;
    hint?: string;
    icon?: string;
    autocomplete?: string;
  }>(),
  { autocomplete: "current-password" }
);

const id = useId();
const visible = shallowRef(false);
const { value, errorMessage } = useField<string>(() => props.name);
const hasError = computed(() => !!errorMessage.value);
</script>
