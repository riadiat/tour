<template>
  <!-- Optional attachments (up to `max` files). -->
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-2">
      <CompanyButton variant="outline" :icon="mdiPaperclip" :disabled="disabled || modelValue.length >= max" @click="input?.click()">
        {{ t("guide.help.ticket.attach") }}
      </CompanyButton>
      <span class="text-xs text-fg-muted">{{ t("guide.help.ticket.attach_hint", { n: max }) }}</span>
    </div>
    <ul v-if="modelValue.length" class="flex flex-wrap gap-2">
      <li v-for="(f, i) in modelValue" :key="`${f.name}-${i}`" class="flex items-center gap-1.5 rounded-lg bg-surface-muted px-2.5 py-1 text-xs text-fg">
        <span class="max-w-[180px] truncate" dir="auto">{{ f.name }}</span>
        <button
          type="button"
          class="text-fg-muted transition hover:text-danger-deep"
          :aria-label="t('guide.help.ticket.remove_file', { name: f.name })"
          :disabled="disabled"
          @click="remove(i)"
        >
          <AppIcon :path="mdiClose" :size="14" />
        </button>
      </li>
    </ul>
    <input ref="input" type="file" multiple class="sr-only" tabindex="-1" @change="onPick" />
  </div>
</template>

<script setup lang="ts">
import { mdiClose, mdiPaperclip } from "@mdi/js";

const props = withDefaults(defineProps<{ modelValue: File[]; max?: number; disabled?: boolean }>(), { max: 5 });
const emit = defineEmits<{ "update:modelValue": [value: File[]] }>();

const { t } = useI18n();
const input = ref<HTMLInputElement | null>(null);

function onPick(e: Event) {
  const el = e.target as HTMLInputElement;
  const picked = Array.from(el.files ?? []);
  el.value = "";
  emit("update:modelValue", [...props.modelValue, ...picked].slice(0, props.max));
}

function remove(i: number) {
  emit("update:modelValue", props.modelValue.filter((_, k) => k !== i));
}
</script>
