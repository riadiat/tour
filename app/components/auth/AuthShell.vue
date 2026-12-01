<template>
  <!-- DOM order [brand, form]: on mobile (flex-col) the brand band sits on top;
       on desktop (lg:flex-row) it falls to the start side (right in RTL) with the
       form on the end side — the natural RTL order, nothing reversed. -->
  <div class="flex min-h-screen flex-col lg:flex-row">
    <AuthBrandPanel :variant="variant" class="lg:w-[46%] lg:max-w-[580px]" />

    <div class="flex flex-1 flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-10">
      <!-- Back link (start side) -->
      <NuxtLink
        v-if="backTo"
        :to="backTo"
        class="group inline-flex items-center gap-2.5 self-start text-[15px] font-medium text-[#414042] transition hover:text-[#101828]"
      >
        <span
          class="flex h-7 w-7 items-center justify-center rounded-full border border-accent/50 text-accent transition group-hover:bg-accent/10"
        >
          <AppIcon :path="mdiArrowRight" :size="16" class="rtl:-scale-x-100" />
        </span>
        {{ backLabel || t("auth.home") }}
      </NuxtLink>
      <button
        v-else
        type="button"
        class="group inline-flex items-center gap-2.5 self-start text-[15px] font-medium text-[#414042] transition hover:text-[#101828]"
        @click="emit('back')"
      >
        <span
          class="flex h-7 w-7 items-center justify-center rounded-full border border-accent/50 text-accent transition group-hover:bg-accent/10"
        >
          <AppIcon :path="mdiArrowRight" :size="16" class="rtl:-scale-x-100" />
        </span>
        {{ backLabel || t("auth.home") }}
      </button>

      <!-- Form content -->
      <div class="flex flex-1 flex-col justify-center py-8">
        <div class="mx-auto w-full" :class="wide ? 'max-w-[560px]' : 'max-w-[460px]'">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiArrowRight } from "@mdi/js";

withDefaults(
  defineProps<{
    variant: "login" | "select" | "visitor" | "guide" | "company";
    /** Internal link for the back control. Omit to emit `back` instead (wizard steps). */
    backTo?: string;
    backLabel?: string;
    /** Wider form column for multi-column wizard steps. */
    wide?: boolean;
  }>(),
  { wide: false }
);

const emit = defineEmits<{ back: [] }>();
const { t } = useI18n();
</script>
