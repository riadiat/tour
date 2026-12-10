<template>
  <div v-if="items.length" class="rounded-[18px] border border-border bg-surface px-6 py-[22px] text-start">
    <h3 class="text-lg font-bold md:text-[19px]" :class="toneText">{{ title }}</h3>
    <ul class="mt-2.5 flex flex-col gap-1.5">
      <li v-for="(item, i) in items" :key="i" class="flex items-start gap-2.5 text-ui leading-[1.7] text-fg">
        <!-- check / cross render as icons; dot is a small marker. -->
        <AppIcon
          v-if="icon !== 'dot'"
          :path="icon === 'check' ? mdiCheck : mdiClose"
          :size="18"
          class="mt-1 shrink-0"
          :class="toneText"
        />
        <span v-else class="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full" :class="toneDot" />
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
  tone?: "success" | "danger" | "warning" | "brand";
}>();

const toneText = computed(
  () =>
    ({
      danger: "text-danger-deep",
      warning: "text-warning-deep",
      success: "text-success-deep",
      brand: "text-primary-deep",
    })[props.tone ?? "brand"]
);
const toneDot = computed(
  () => ({ danger: "bg-danger", warning: "bg-warning", success: "bg-success", brand: "bg-primary" })[
    props.tone ?? "brand"
  ]
);
</script>
