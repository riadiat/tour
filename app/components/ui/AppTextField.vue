<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-sm font-medium text-fg">
      {{ label }}
    </label>

    <div class="relative">
      <span
        v-if="icon || $slots.prefix"
        class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-fg-muted"
      >
        <slot name="prefix">
          <AppIcon v-if="icon" :path="icon" :size="20" />
        </slot>
      </span>

      <input
        :id="id"
        v-model="value"
        v-bind="$attrs"
        :type="type"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :aria-invalid="hasError || undefined"
        class="w-full rounded-control border bg-surface px-3.5 py-2.5 text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal disabled:cursor-not-allowed disabled:opacity-60"
        :class="[
          hasError ? 'border-danger' : 'border-border',
          (icon || $slots.prefix) && 'ps-10',
          $slots.suffix && 'pe-10',
        ]"
      />

      <span
        v-if="$slots.suffix"
        class="absolute inset-y-0 end-0 flex items-center pe-2 text-fg-muted"
      >
        <slot name="suffix" />
      </span>
    </div>

    <p v-if="hasError" class="text-xs text-danger-deep">{{ errorMessage }}</p>
    <p v-else-if="hint" class="text-xs text-fg-muted">{{ hint }}</p>
  </div>
</template>

<script setup lang="ts">
import { useField } from "vee-validate";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** Field name — must match a key in the parent `useForm` schema. */
    name: string;
    label?: string;
    type?: string;
    placeholder?: string;
    hint?: string;
    /** MDI path string for a leading icon (import from @mdi/js). */
    icon?: string;
    autocomplete?: string;
  }>(),
  { type: "text", autocomplete: "off" }
);

const id = useId();
const { value, errorMessage } = useField<string | number>(() => props.name);
const hasError = computed(() => !!errorMessage.value);
</script>
