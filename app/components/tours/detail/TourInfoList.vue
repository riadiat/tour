<template>
  <div v-if="items.length" class="rounded-card border border-border bg-surface p-5 text-start">
    <h3 class="text-base font-bold" :class="toneText">{{ title }}</h3>
    <ul class="mt-3 flex flex-col gap-2.5">
      <li v-for="(item, i) in items" :key="i" class="flex items-start gap-2.5 text-sm text-fg">
        <!-- check / cross render as icons; dot is a small marker. -->
        <AppIcon
          v-if="icon !== 'dot'"
          :path="icon === 'check' ? mdiCheck : mdiClose"
          :size="18"
          class="mt-0.5 shrink-0"
          :class="toneText"
        />
        <span v-else class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" :class="toneDot" />
        <span>{{ item }}</span>
      </li>
    </ul>
    <!-- Optional footer (e.g. a map link under the meeting point). -->
    <slot />
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiClose } from "@mdi/js";

const props = defineProps<{
  title: string;
  items: string[];
  icon?: "check" | "cross" | "dot";
  tone?: "success" | "danger";
}>();

const toneText = computed(() =>
  props.tone === "danger" ? "text-danger" : "text-primary-deep"
);
const toneDot = computed(() =>
  props.tone === "danger" ? "bg-danger" : "bg-primary"
);
</script>
