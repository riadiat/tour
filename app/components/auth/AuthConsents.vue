<template>
  <div class="flex flex-col gap-2.5">
    <label
      v-for="c in items"
      :key="c.key"
      class="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#344054]"
    >
      <input
        type="checkbox"
        class="peer sr-only"
        :checked="c.model.value"
        @change="c.model.value = ($event.target as HTMLInputElement).checked"
      />
      <span
        class="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border text-white transition peer-checked:border-primary peer-checked:bg-primary"
        :class="error ? 'border-danger' : 'border-[#d0d5dd]'"
      >
        <AppIcon v-show="c.model.value" :path="mdiCheck" :size="12" />
      </span>
      <span class="flex items-center gap-1">
        {{ t("auth.agree") }}
        <NuxtLink :to="localePath(c.to)" class="font-bold text-primary hover:underline" @click.stop>
          {{ t(c.label) }}
        </NuxtLink>
      </span>
    </label>
    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

defineProps<{ error?: string }>();
const terms = defineModel<boolean>("terms", { required: true });
const privacy = defineModel<boolean>("privacy", { required: true });

const { t } = useI18n();
const localePath = useLocalePath();

const items = [
  { key: "terms", model: terms, label: "auth.terms", to: "/terms" },
  { key: "privacy", model: privacy, label: "auth.privacy", to: "/privacy" },
] as const;
</script>
