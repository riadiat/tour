<template>
  <div>
    <LegalBreadcrumb :current="t('legal.privacy.breadcrumb')" />
    <LegalHero
      :title="t('legal.privacy.hero_title')"
      :subtitle="t('legal.privacy.hero_subtitle')"
    />
    <LazyLegalContent
      :intro-title="t('legal.privacy.intro_title')"
      :intro-text="t('legal.privacy.intro_text')"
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

// GET `privacy` → { data: LegalDoc }
const { data: doc, pending, error, refresh } = await useLegalDoc("privacy");

useSeoMeta({
  title: () => t("legal.privacy.seo_title"),
  description: () => t("legal.privacy.seo_description"),
});
</script>
