<template>
  <fieldset>
    <legend v-if="label" class="mb-3 text-sm font-medium text-fg">{{ label }}</legend>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <button
        v-for="service in services"
        :key="service.id"
        type="button"
        class="flex flex-col items-start gap-1 rounded-xl border p-4 text-start transition"
        :class="
          isOn(service.id)
            ? 'border-primary bg-primary/5'
            : 'border-border bg-surface hover:border-primary/60'
        "
        :aria-pressed="isOn(service.id)"
        @click="toggle(service.id)"
      >
        <span class="text-sm font-bold text-fg">{{ service.title }}</span>
        <span class="text-xs text-fg-subtle">{{ service.meta }}</span>
        <span class="mt-1 text-[13px] font-semibold" :class="isOn(service.id) ? 'text-primary-deep' : 'text-fg'">
          {{ isOn(service.id) ? t("company.offer.included") : `+ ${sar(service.price ?? 0)}` }}
        </span>
      </button>
    </div>
  </fieldset>
</template>

<script setup lang="ts">
import { useField } from "vee-validate";
import type { PlatformService } from "~/types/company";

// Optional partner add-ons as selectable cards (string[] form field of ids).
const props = defineProps<{ name: string; services: PlatformService[]; label?: string }>();

const { t } = useI18n();
const { sar } = useMoney();
const { value } = useField<string[]>(() => props.name);

const isOn = (id: string) => (value.value ?? []).includes(id);
function toggle(id: string) {
  const cur = value.value ?? [];
  value.value = isOn(id) ? cur.filter((x) => x !== id) : [...cur, id];
}
</script>
