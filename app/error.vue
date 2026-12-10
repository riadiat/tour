<template>
  <NuxtLayout name="default">
    <section class="bg-bg">
      <div class="mx-auto flex max-w-container flex-col items-center px-4 py-20 text-center md:py-28">
        <span class="grid size-20 place-items-center rounded-full bg-primary/10 text-primary-deep">
          <AppIcon :path="is404 ? mdiMapSearchOutline : mdiAlertCircleOutline" :size="40" />
        </span>

        <p class="mt-6 text-sm font-bold tracking-wide text-primary-deep" dir="ltr">{{ statusCode }}</p>
        <h1 class="mt-2 text-3xl font-bold text-fg md:text-4xl">{{ title }}</h1>
        <p class="mt-3 max-w-md text-fg-muted md:text-lg">{{ body }}</p>

        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            class="rounded-control bg-primary-fill px-6 py-3 font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            @click="goHome"
          >
            {{ t("errors.home") }}
          </button>
          <button
            v-if="!is404"
            type="button"
            class="rounded-control border border-primary px-6 py-3 font-bold text-primary-deep transition hover:bg-primary/5"
            @click="retry"
          >
            {{ t("errors.retry") }}
          </button>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>

<script setup lang="ts">
// Branded error page (replaces Nuxt's default English one). Nuxt keeps the
// HTTP status of the thrown error (404 stays 404 on SSR). Only localized copy
// is shown — never `error.message`, `statusMessage` or a stack trace — so no
// internal detail leaks. The known `statusMessage`s thrown by our pages pick a
// more specific Arabic/English line.
import type { NuxtError } from "#app";
import { mdiAlertCircleOutline, mdiMapSearchOutline } from "@mdi/js";

const props = defineProps<{ error: NuxtError }>();

const { t, locale, locales } = useI18n();
const localePath = useLocalePath();
const { theme } = useTheme();

const statusCode = computed(() => props.error?.statusCode || 500);
const is404 = computed(() => statusCode.value === 404);

/** statusMessage thrown by our pages → `errors.not_found.*` key. */
const ENTITY_BY_MESSAGE: Record<string, string> = {
  "Tour not found": "tour",
  "City not found": "city",
  "Guide not found": "guide",
  "Booking not found": "booking",
};

const entity = computed(() =>
  is404.value ? (ENTITY_BY_MESSAGE[props.error?.statusMessage ?? ""] ?? "page") : null
);

const title = computed(() => {
  if (entity.value) return t(`errors.not_found.${entity.value}`);
  if (statusCode.value === 403) return t("errors.forbidden.title");
  if (statusCode.value === 503) return t("errors.unavailable.title");
  return t("errors.server.title");
});

const body = computed(() => {
  if (is404.value) return t("errors.not_found.body");
  if (statusCode.value === 403) return t("errors.forbidden.body");
  if (statusCode.value === 503) return t("errors.unavailable.body");
  return t("errors.server.body");
});

function goHome() {
  clearError({ redirect: localePath("/") });
}

/** Reload the same URL — a transient server/network failure usually clears. */
function retry() {
  if (import.meta.client) window.location.reload();
}

// error.vue renders instead of app.vue, so re-bind <html> lang/dir/theme here.
const dir = computed(() => {
  const current = (locales.value as { code: string; dir?: string }[]).find((l) => l.code === locale.value);
  return current?.dir ?? (locale.value === "ar" ? "rtl" : "ltr");
});

// Error pages are never indexable and carry no canonical/hreflang (app.vue,
// which adds those, isn't mounted here). The HTTP status is the real 404/5xx.
useSeoMeta({ robots: "noindex, follow" });

useHead({
  title: () => `${title.value} | ${t("brand")}`,
  htmlAttrs: {
    lang: computed(() => locale.value),
    dir,
    class: computed(() => (theme.value === "dark" ? "dark" : "")),
  },
});
</script>
