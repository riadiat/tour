<template>
  <section class="bg-primary-darkest text-white">
    <div class="mx-auto max-w-container px-4 py-10 md:px-8 md:py-14 lg:px-12 lg:py-16">
      <!-- Breadcrumb -->
      <nav
        class="flex items-center gap-2 text-sm text-white/70"
        :aria-label="t('legal.common.breadcrumb_home')"
      >
        <NuxtLink :to="localePath('/')" class="transition hover:text-white">
          {{ t("legal.common.breadcrumb_home") }}
        </NuxtLink>
        <AppIcon :path="mdiChevronLeft" :size="16" class="ltr:rotate-180" />
        <span class="text-white" aria-current="page">{{ breadcrumb }}</span>
      </nav>

      <h1 class="mt-5 text-3xl font-bold md:text-4xl lg:text-[2.75rem]">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="mt-3 max-w-2xl text-sm text-white/80 md:text-base">
        {{ subtitle }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronLeft } from "@mdi/js";

defineProps<{
  title: string;
  subtitle?: string;
  /** Current-page label shown as the last breadcrumb crumb. */
  breadcrumb: string;
}>();

const { t } = useI18n();
const localePath = useLocalePath();
</script>
