<template>
  <div class="flex justify-center gap-3" dir="ltr">
    <input
      v-for="(d, i) in length"
      :key="i"
      :ref="(el) => (boxes[i] = el as HTMLInputElement)"
      :value="digits[i]"
      type="text"
      inputmode="numeric"
      maxlength="1"
      autocomplete="one-time-code"
      :aria-label="`${t('auth.otp.label')} ${i + 1}`"
      class="h-14 w-12 rounded-xl border bg-white text-center text-2xl font-bold text-[#101828] outline-none transition focus:border-primary focus:shadow-focus-teal sm:h-16 sm:w-14"
      :class="digits[i] ? 'border-primary' : 'border-[#d0d5dd]'"
      @input="onInput(i, $event)"
      @keydown="onKeydown(i, $event)"
      @paste="onPaste"
    />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ modelValue: string; length?: number }>(),
  { length: 4 }
);
const emit = defineEmits<{ "update:modelValue": [string]; complete: [string] }>();

const { t } = useI18n();
const boxes = ref<HTMLInputElement[]>([]);
const digits = computed(() =>
  Array.from({ length: props.length }, (_, i) => props.modelValue[i] ?? "")
);

function commit(next: string[]) {
  const value = next.join("").slice(0, props.length);
  emit("update:modelValue", value);
  if (value.length === props.length) emit("complete", value);
}

function onInput(i: number, e: Event) {
  const raw = (e.target as HTMLInputElement).value.replace(/\D/g, "");
  const next = [...digits.value];
  next[i] = raw.slice(-1);
  commit(next);
  if (raw && i < props.length - 1) boxes.value[i + 1]?.focus();
}

function onKeydown(i: number, e: KeyboardEvent) {
  if (e.key === "Backspace" && !digits.value[i] && i > 0) {
    boxes.value[i - 1]?.focus();
  }
  if (e.key === "ArrowLeft" && i > 0) boxes.value[i - 1]?.focus();
  if (e.key === "ArrowRight" && i < props.length - 1) boxes.value[i + 1]?.focus();
}

function onPaste(e: ClipboardEvent) {
  e.preventDefault();
  const text = (e.clipboardData?.getData("text") ?? "").replace(/\D/g, "").slice(0, props.length);
  if (!text) return;
  commit(text.split(""));
  boxes.value[Math.min(text.length, props.length - 1)]?.focus();
}
</script>
