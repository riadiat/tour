<template>
  <aside
    class="rounded-card border border-border bg-surface p-6 shadow-card"
  >
    <h2 class="text-lg font-bold text-fg">
      {{ t("legal.common.sidebar.title") }}
    </h2>

    <nav class="mt-4 flex flex-col gap-3 text-[0.9375rem]">
      <template v-for="link in links" :key="link.key">
        <NuxtLink
          v-if="link.to"
          :to="link.to"
          class="transition"
          :class="
            link.key === active
              ? 'font-semibold text-primary-deep'
              : 'text-fg-muted hover:text-primary-deep'
          "
          :aria-current="link.key === active ? 'page' : undefined"
        >
          {{ t(`legal.common.sidebar.${link.key}`) }}
        </NuxtLink>
        <!-- Routes not published yet: shown for context, not clickable. -->
        <span v-else class="text-fg-muted">
          {{ t(`legal.common.sidebar.${link.key}`) }}
        </span>
      </template>
    </nav>

    <!-- Help box -->
    <div class="mt-6 rounded-surface border border-primary/20 bg-primary/5 p-4">
      <p class="flex items-center gap-2 font-semibold text-fg">
        <AppIcon :path="mdiLifebuoy" :size="18" class="text-primary-deep" />
        {{ t("legal.common.sidebar.help_title") }}
      </p>
      <!-- Official channels from the site settings only (useContactInfo); when
           none are set yet, point to the contact form instead. -->
      <p class="mt-2 flex flex-col gap-1 text-sm leading-6 text-fg-muted">
        <a v-if="contact.whatsapp" :href="contactLinks.whatsapp!" target="_blank" rel="noopener" class="hover:text-primary-deep">
          {{ t("legal.common.sidebar.help_whatsapp") }} <span dir="ltr">{{ contact.whatsapp }}</span>
        </a>
        <a v-if="contact.email" :href="contactLinks.email!" class="hover:text-primary-deep" dir="ltr">{{ contact.email }}</a>
        <span v-if="contact.hours">{{ contact.hours }}</span>
        <NuxtLink v-if="!hasAny" :to="localePath('/contact')" class="font-semibold text-primary-deep hover:underline">
          {{ t("legal.common.sidebar.help_contact") }}
        </NuxtLink>
      </p>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { mdiLifebuoy } from "@mdi/js";

defineProps<{
  /** Which link is the current page (matches a `legal.common.sidebar.*` key). */
  active?: string;
}>();

const { t } = useI18n();
const localePath = useLocalePath();
const { info: contact, links: contactLinks, hasAny } = useContactInfo();

// `to: null` → route not published yet; rendered as plain (non-clickable) text.
const links = computed(() => [
  { key: "about", to: localePath("/about") },
  { key: "terms", to: localePath("/terms") },
  { key: "privacy", to: localePath("/privacy") },
  { key: "refund", to: localePath("/refund") },
  { key: "faq", to: localePath("/faq") },
]);
</script>
