<template>
  <div>
    <LegalHero
      :breadcrumb="t('legal.privacy.breadcrumb')"
      :title="t('legal.privacy.hero_title')"
      :subtitle="t('legal.privacy.hero_subtitle')"
    />
    <LazyLegalContent
      :description="doc?.description ?? null"
      :pending="pending"
      :has-error="!!error"
      active="privacy"
      hydrate-on-visible
      @retry="refresh"
    />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();

// GET `privacy` → { data: LegalDoc }
const { data: doc, pending, error, refresh } = await useLegalDoc("privacy");

usePageSeo({
  title: () => t("legal.privacy.seo_title"),
  description: () => t("legal.privacy.seo_description"),
  // Mirrors <LegalHero>'s trail: Home → this page.
  breadcrumbs: () => [{ name: t("legal.privacy.breadcrumb") }],
});
</script>
