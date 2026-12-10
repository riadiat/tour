<template>
  <div>
    <!-- Empty dropzone -->
    <button
      v-if="!modelValue"
      type="button"
      class="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
      :class="dragging ? 'border-primary bg-primary/10' : 'border-ink-line bg-ink-faint hover:border-primary/60'"
      @click="input?.click()"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="onDrop"
    >
      <span class="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary-deep">
        <AppIcon :path="mdiTrayArrowUp" :size="22" />
      </span>
      <span class="text-sm text-ink-body">
        <span class="font-bold text-primary-deep">{{ t("auth.upload_cta") }}</span>
        {{ " " }}{{ t("auth.upload_drag") }}
      </span>
      <span class="text-xs text-ink-muted">{{ formats || t("auth.upload_formats") }}</span>
    </button>

    <!-- Uploaded state -->
    <div
      v-else
      class="flex items-center gap-3 rounded-xl border border-ink-line bg-white p-3"
    >
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-deep">
        <AppIcon :path="mdiFileCheckOutline" :size="22" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold text-ink" dir="ltr">{{ modelValue.name }}</p>
        <p class="text-xs text-ink-muted">
          <span dir="ltr">{{ prettySize }}</span>
          <span class="text-primary-deep"> · {{ t("auth.upload_done") }}</span>
        </p>
      </div>
      <button
        type="button"
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition hover:bg-danger/10 hover:text-danger-deep relative before:absolute before:-inset-1.5 before:content-['']"
        :aria-label="t('auth.upload_remove')"
        @click="clear"
      >
        <AppIcon :path="mdiTrashCanOutline" :size="18" />
      </button>
    </div>

    <input
      ref="input"
      type="file"
      class="sr-only"
      :accept="accept"
      @change="onChange"
    />
  </div>
</template>

<script setup lang="ts">
import { mdiTrayArrowUp, mdiFileCheckOutline, mdiTrashCanOutline } from "@mdi/js";

const props = defineProps<{
  modelValue: File | null;
  accept?: string;
  formats?: string;
}>();

const emit = defineEmits<{ "update:modelValue": [File | null] }>();

const { t } = useI18n();
const input = ref<HTMLInputElement | null>(null);
const dragging = ref(false);

const prettySize = computed(() => {
  const b = props.modelValue?.size ?? 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
});

function onChange(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0] ?? null;
  if (f) emit("update:modelValue", f);
}
function onDrop(e: DragEvent) {
  dragging.value = false;
  const f = e.dataTransfer?.files?.[0] ?? null;
  if (f) emit("update:modelValue", f);
}
function clear() {
  if (input.value) input.value.value = "";
  emit("update:modelValue", null);
}
</script>
