<template>
  <!-- Optional attachments: up to `max` files, 10MB each, jpg/png/webp/pdf. -->
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <CompanyButton variant="outline" :icon="mdiPaperclip" :disabled="disabled || modelValue.length >= max" @click="input?.click()">
        {{ t("support.files.attach") }}
      </CompanyButton>
      <span class="text-xs text-fg-muted">{{ t("support.files.hint", { n: max, mb: MAX_TICKET_FILE_MB }) }}</span>
    </div>
    <ul v-if="modelValue.length" class="flex flex-wrap gap-2">
      <li v-for="(f, i) in modelValue" :key="`${f.name}-${i}`" class="flex items-center gap-1.5 rounded-lg bg-surface-muted px-2.5 py-1 text-xs text-fg">
        <span class="max-w-[180px] truncate" dir="auto">{{ f.name }}</span>
        <button
          type="button"
          class="text-fg-muted transition hover:text-danger-deep"
          :aria-label="t('support.files.remove', { name: f.name })"
          :disabled="disabled"
          @click="remove(i)"
        >
          <AppIcon :path="mdiClose" :size="14" />
        </button>
      </li>
    </ul>
    <p v-if="rejected" class="text-xs text-danger-deep" role="alert">{{ rejected }}</p>
    <input ref="input" type="file" multiple :accept="TICKET_FILE_ACCEPT" class="sr-only" tabindex="-1" @change="onPick" />
  </div>
</template>

<script setup lang="ts">
import { mdiClose, mdiPaperclip } from "@mdi/js";
import { MAX_TICKET_FILE_MB, MAX_TICKET_FILES, TICKET_FILE_ACCEPT, TICKET_FILE_TYPES } from "~/composables/useSupport";

const props = withDefaults(defineProps<{ modelValue: File[]; max?: number; disabled?: boolean }>(), {
  max: MAX_TICKET_FILES,
});
const emit = defineEmits<{ "update:modelValue": [value: File[]] }>();

const { t } = useI18n();
const input = ref<HTMLInputElement | null>(null);
const rejected = ref("");

const EXT = /\.(jpe?g|png|webp|pdf)$/i;

/** Files the server would refuse are kept out, and named, before sending. */
function onPick(e: Event) {
  const el = e.target as HTMLInputElement;
  const picked = Array.from(el.files ?? []);
  el.value = "";
  const badType = picked.filter((f) => !TICKET_FILE_TYPES.includes(f.type) && !EXT.test(f.name));
  const tooBig = picked.filter((f) => !badType.includes(f) && f.size > MAX_TICKET_FILE_MB * 1024 * 1024);
  const ok = picked.filter((f) => !badType.includes(f) && !tooBig.includes(f));
  const room = props.max - props.modelValue.length;
  rejected.value = [
    badType.length ? t("support.files.bad_type", { names: badType.map((f) => f.name).join(", ") }) : "",
    tooBig.length ? t("support.files.too_big", { names: tooBig.map((f) => f.name).join(", "), mb: MAX_TICKET_FILE_MB }) : "",
    ok.length > room ? t("support.files.too_many", { n: props.max }) : "",
  ]
    .filter(Boolean)
    .join(" ");
  emit("update:modelValue", [...props.modelValue, ...ok].slice(0, props.max));
}

function remove(i: number) {
  rejected.value = "";
  emit("update:modelValue", props.modelValue.filter((_, k) => k !== i));
}

defineExpose({ clear: () => (rejected.value = "") });
</script>
