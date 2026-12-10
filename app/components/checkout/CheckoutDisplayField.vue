<template>
  <!-- A labelled field for pre-filled / confirmed values (verified phone, member
       details). Looks like AppTextField but is plain v-model — AppTextField is
       vee-validate driven and can't be seeded with an initial value. Pass
       `readonly` for display-only values; use the #suffix slot for a trailing
       badge (e.g. "✓ verified"), mirrored to the end edge in RTL. -->
  <div class="flex flex-col gap-1.5">
    <label :for="id" class="text-sm font-medium text-fg">{{ label }}</label>
    <div class="relative">
      <input
        :id="id"
        :value="modelValue"
        :type="type"
        :readonly="readonly"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :required="required"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
        class="w-full rounded-control border bg-surface px-3.5 py-2.5 text-fg outline-none transition placeholder:text-fg-subtle focus:border-primary focus:shadow-focus-teal read-only:cursor-default read-only:text-fg-muted"
        :class="[$slots.suffix && 'pe-28', error ? 'border-danger' : 'border-border']"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <span
        v-if="$slots.suffix"
        class="pointer-events-none absolute inset-y-0 end-0 flex items-center pe-3.5"
      >
        <slot name="suffix" />
      </span>
    </div>
    <p v-if="error" :id="`${id}-error`" class="text-xs text-danger-deep">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    modelValue?: string;
    type?: string;
    readonly?: boolean;
    placeholder?: string;
    autocomplete?: string;
    required?: boolean;
    /** Validation message shown under the field (and marks it invalid). */
    error?: string | null;
  }>(),
  { type: "text" }
);
const emit = defineEmits<{ "update:modelValue": [string] }>();
const id = useId();
</script>
