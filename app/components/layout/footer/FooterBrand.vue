<template>
  <div class="flex flex-col items-start gap-3">
    <NuxtLink :to="localePath('/')" :aria-label="t('footer.logo_alt')" class="inline-flex">
      <img
        src="/brand/logo-footer.svg"
        :alt="t('footer.logo_alt')"
        width="166"
        height="60"
        loading="lazy"
        class="h-[60px] w-auto"
      />
    </NuxtLink>

    <p class="max-w-[320px] text-sm leading-relaxed text-white">{{ t("footer.brand_desc") }}</p>

    <p v-if="licenseText" class="inline-flex items-center gap-2 rounded-[10px] bg-white/[0.08] px-3 py-2">
      <span class="text-[13px] font-semibold text-white">{{ licenseText }}</span>
      <AppIcon :path="mdiCheck" :size="16" class="shrink-0 text-primary" />
    </p>

    <ul v-if="storeBadges.length" class="flex flex-wrap gap-3" :aria-label="t('footer.stores_label')">
      <li v-for="badge in storeBadges" :key="badge.name">
        <a :href="badge.href" target="_blank" rel="noopener" class="block transition hover:opacity-85">
          <img :src="badge.src" :alt="badge.name" :width="badge.width" :height="badge.height" loading="lazy" />
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";
import type { FooterStoreBadge } from "~/composables/useFooterContent";

defineProps<{ licenseText: string | null; storeBadges: FooterStoreBadge[] }>();

const { t } = useI18n();
const localePath = useLocalePath();
</script>
