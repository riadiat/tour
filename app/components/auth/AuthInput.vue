<template>
  <div class="relative">
    <span
      v-if="$slots.prefix"
      class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-[15px] text-[#667085]"
    >
      <slot name="prefix" />
    </span>

    <input
      :id="id"
      :type="isPassword && visible ? 'text' : type"
      :value="modelValue"
      :placeholder="placeholder"
      :dir="resolvedDir"
      :autocomplete="autocomplete"
      :aria-invalid="invalid || undefined"
      class="auth-control"
      :class="[invalid && 'is-error', $slots.prefix && 'ps-[88px]', isPassword && 'pe-11']"
      v-bind="$attrs"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />

    <button
      v-if="isPassword"
      type="button"
      class="absolute inset-y-0 end-0 flex items-center pe-3 text-[#667085] transition hover:text-[#101828]"
      :aria-label="visible ? 'Hide password' : 'Show password'"
      :aria-pressed="visible"
      @click="visible = !visible"
    >
      <AppIcon :path="visible ? mdiEyeOffOutline : mdiEyeOutline" :size="20" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { mdiEyeOutline, mdiEyeOffOutline } from "@mdi/js";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    id?: string;
    type?: string;
    placeholder?: string;
    invalid?: boolean;
    autocomplete?: string;
    /** Force a text direction; otherwise LTR for email/tel/url/password/date. */
    dir?: "rtl" | "ltr";
  }>(),
  { type: "text", autocomplete: "off" }
);

const emit = defineEmits<{ "update:modelValue": [string] }>();

const visible = shallowRef(false);
const isPassword = computed(() => props.type === "password");

const resolvedDir = computed(() => {
  if (props.dir) return props.dir;
  return ["email", "tel", "url", "password", "number", "date"].includes(props.type)
    ? "ltr"
    : undefined;
});
</script>
