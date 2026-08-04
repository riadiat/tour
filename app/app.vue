<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
// Bind the <html> attributes from a single place:
//  - lang/dir follow the active i18n locale (ar → rtl, en → ltr)
//  - class="dark" follows the persisted theme cookie, so SSR emits the right
//    theme in the first paint (no flash of the wrong theme on load).
const { t, locale, locales } = useI18n();
const { theme } = useTheme();

// Locale-aware SEO — title/description track the active language.
useSeoMeta({
  title: () => t("seo.title"),
  description: () => t("seo.description"),
  ogTitle: () => t("seo.title"),
  ogDescription: () => t("seo.description"),
  ogSiteName: () => t("brand"),
  twitterTitle: () => t("seo.title"),
  twitterDescription: () => t("seo.description"),
});

const dir = computed(() => {
  const current = (locales.value as { code: string; dir?: string }[]).find(
    (l) => l.code === locale.value
  );
  return current?.dir ?? (locale.value === "ar" ? "rtl" : "ltr");
});

useHead({
  htmlAttrs: {
    lang: computed(() => locale.value),
    dir,
    class: computed(() => (theme.value === "dark" ? "dark" : "")),
  },
});
</script>
