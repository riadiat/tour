<template>
  <section
    class="flex flex-col gap-4 rounded-[20px] bg-footer-card px-5 py-5 text-footer-card-fg sm:px-7 sm:py-[22px] lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-6"
    aria-labelledby="footer-newsletter-title"
  >
    <div class="flex flex-col gap-0.5">
      <h2 id="footer-newsletter-title" class="flex items-center gap-2 text-lg font-bold md:text-xl">
        {{ title }}
        <AppIcon :path="mdiEmailOutline" :size="20" class="shrink-0 text-footer-card-muted" />
      </h2>
      <p class="text-sm text-footer-card-muted">{{ subtitle }}</p>
    </div>

    <form class="flex w-full gap-2 lg:w-auto" novalidate @submit.prevent="subscribe">
      <input
        v-model="email"
        type="email"
        autocomplete="email"
        :placeholder="t('footer.newsletter.placeholder')"
        :aria-label="t('footer.newsletter.placeholder')"
        :aria-invalid="status === 'invalid' || undefined"
        class="h-12 min-w-0 flex-1 rounded-[12px] border border-footer-input-border bg-white px-4 text-sm text-footer-card-fg outline-none transition placeholder:text-footer-input-placeholder focus:border-footer-cta lg:w-[280px] lg:flex-none"
      />
      <button
        type="submit"
        :disabled="pending"
        class="h-12 shrink-0 rounded-[12px] bg-footer-cta px-5 text-[15px] font-bold text-white transition hover:bg-footer-cta-hover disabled:opacity-60"
      >
        {{ t("footer.newsletter.submit") }}
      </button>
    </form>

    <p
      v-if="message"
      role="status"
      class="basis-full text-sm"
      :class="status === 'success' ? 'text-success' : 'text-danger'"
    >
      {{ message }}
    </p>
  </section>
</template>

<script setup lang="ts">
import { mdiEmailOutline } from "@mdi/js";

defineProps<{ title: string; subtitle: string }>();

const { t } = useI18n();
const { email, pending, status, message, subscribe } = useNewsletterSubscribe();
</script>
