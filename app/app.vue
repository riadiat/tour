<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppNoticeToast />
</template>

<script setup lang="ts">
// Bind the <html> attributes from a single place:
//  - lang/dir follow the active i18n locale (ar → rtl, en → ltr)
//  - class="dark" follows the persisted theme cookie, so SSR emits the right
//    theme in the first paint (no flash of the wrong theme on load).
const { locale, locales } = useI18n();
const { theme } = useTheme();

// Site-wide SEO: title template, default meta/OG image, canonical + hreflang.
// Pages add their own title/description/JSON-LD through usePageSeo().
useSiteSeo();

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
