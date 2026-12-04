<template>
  <div>
    <LegalHero
      :breadcrumb="t('legal.refund.breadcrumb')"
      :title="t('legal.refund.hero_title')"
      :subtitle="t('legal.refund.hero_subtitle')"
    />
    <LegalRefund />
  </div>
</template>


<script setup lang="ts">
const { t } = useI18n();

useSeoMeta({
  title: () => t("legal.refund.seo_title"),
  description: () => t("legal.refund.seo_description"),
});
</script>
