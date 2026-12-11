<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppNoticeToast />
  <!-- Accessibility panel hidden for now; uncomment both to bring it back. -->
  <!-- <AccessibilityButton /> -->
  <!-- <AccessibilityPanel /> -->
</template>

<script setup lang="ts">
// Effects of the accessibility panel (classes set on <html> below).
import "~/assets/css/accessibility.css";

// Bind the <html> attributes from a single place:
//  - lang/dir follow the active i18n locale (ar → rtl, en → ltr)
//  - class="dark" follows the persisted theme cookie, so SSR emits the right
//    theme in the first paint (no flash of the wrong theme on load).
const { locale, locales } = useI18n();
const { theme } = useTheme();
// Accessibility panel preferences (cookie-backed, so SSR already applies them).
const { prefs: a11y, htmlClasses: a11yClasses } = useAccessibility();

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
    class: computed(() =>
      [theme.value === "dark" && "dark", ...a11yClasses.value].filter(Boolean).join(" ")
    ),
    style: computed(() =>
      a11y.value.fontScale === 100 ? "" : `--a11y-font-scale: ${a11y.value.fontScale / 100}`
    ),
  },
});
</script>
