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

usePageSeo({
  title: () => t("legal.refund.seo_title"),
  description: () => t("legal.refund.seo_description"),
  // Mirrors <LegalHero>'s trail: Home → this page.
  breadcrumbs: () => [{ name: t("legal.refund.breadcrumb") }],
});
</script>
