<template>
  <div
    class="flex flex-col items-center gap-4 text-center text-meta text-footer-muted lg:flex-row lg:justify-between lg:text-start"
  >
    <p>
      {{ t("footer.copyright", { year }) }}
      <span aria-hidden="true" class="mx-1.5">·</span>
      {{ t("footer.cr_number", { number: "1010457094" }) }}
    </p>

    <ul class="flex flex-wrap items-center justify-center gap-x-[18px] gap-y-2">
      <li>
        <a href="https://riadiat.sa" target="_blank" rel="noopener" class="inline-flex items-center gap-1 transition hover:text-white">
          {{ t("footer.platform") }}
          <AppIcon :path="mdiArrowTopRight" :size="14" />
        </a>
      </li>
      <li>
        <NuxtLink :to="localePath('/privacy')" class="transition hover:text-white">{{ t("footer.privacy") }}</NuxtLink>
      </li>
      <li>
        <NuxtLink :to="localePath('/terms')" class="transition hover:text-white">{{ t("footer.terms") }}</NuxtLink>
      </li>
    </ul>

    <ul v-if="socialLinks.length" class="flex flex-wrap items-center justify-center gap-2" :aria-label="t('footer.social_label')">
      <li v-for="social in socialLinks" :key="social.platform">
        <a
          :href="social.href"
          :aria-label="social.label"
          target="_blank"
          rel="noopener noreferrer"
          class="flex size-8 items-center justify-center rounded-full font-bold transition hover:bg-white/10"
        >
          <img v-if="social.icon" :src="social.icon" alt="" width="20" height="20" loading="lazy" />
          <span v-else>{{ social.label }}</span>
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { mdiArrowTopRight } from "@mdi/js";
import type { FooterSocialLink } from "~/composables/useFooterContent";

defineProps<{ socialLinks: FooterSocialLink[] }>();

const { t } = useI18n();
const localePath = useLocalePath();
const year = new Date().getFullYear();
</script>
