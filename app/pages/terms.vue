<template>
  <div>
    <LegalHero
      :breadcrumb="t('legal.terms.breadcrumb')"
      :title="t('legal.terms.hero_title')"
      :subtitle="t('legal.terms.hero_subtitle')"
    />
    <LazyLegalContent
      :description="doc?.description ?? null"
      :pending="pending"
      :has-error="!!error"
      active="terms"
      hydrate-on-visible
      @retry="refresh"
    />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();

// GET `terms` → { data: LegalDoc }
const { data: doc, pending, error, refresh } = await useLegalDoc("terms");

usePageSeo({
  title: () => t("legal.terms.seo_title"),
  description: () => t("legal.terms.seo_description"),
  // Mirrors <LegalHero>'s trail: Home → this page.
  breadcrumbs: () => [{ name: t("legal.terms.breadcrumb") }],
});
</script>
