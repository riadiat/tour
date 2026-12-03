<template>
  <div>
    <LegalBreadcrumb :current="t('legal.terms.breadcrumb')" />
    <LegalHero
      :title="t('legal.terms.hero_title')"
      :subtitle="t('legal.terms.hero_subtitle')"
    />
    <LazyLegalContent
      :intro-title="t('legal.terms.intro_title')"
      :intro-text="t('legal.terms.intro_text')"
      :description="doc?.description ?? null"
      :updated-at="doc?.updated_at ?? null"
      :pending="pending"
      :has-error="!!error"
      hydrate-on-visible
      @retry="refresh"
    />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();

// GET `terms` → { data: LegalDoc }
const { data: doc, pending, error, refresh } = await useLegalDoc("terms");

useSeoMeta({
  title: () => t("legal.terms.seo_title"),
  description: () => t("legal.terms.seo_description"),
});
</script>
