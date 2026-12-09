<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <!-- Title on the start edge, "all questions" link on the end. -->
    <header class="flex items-center justify-between gap-3">
      <h2 class="text-lg font-bold text-fg">{{ t("guide.help.faq.title") }}</h2>
      <NuxtLink :to="localePath('/faq')" class="text-sm font-semibold text-primary hover:text-primary-deep">
        {{ t("guide.help.faq.all") }}
      </NuxtLink>
    </header>

    <div v-if="loading" class="flex flex-col gap-3" aria-busy="true">
      <div v-for="i in 5" :key="i" class="h-12 animate-pulse rounded-lg bg-surface-muted" />
    </div>

    <ul v-else-if="items.length">
      <li v-for="(item, i) in items" :key="item.id" class="border-b border-border py-3">
        <!-- Question leads on the start edge, the +/− trails on the end. -->
        <button
          :id="`help-faq-${item.id}`"
          type="button"
          class="flex w-full items-center justify-between gap-3 text-start"
          :aria-expanded="open === i"
          :aria-controls="`help-faq-panel-${item.id}`"
          @click="open = open === i ? -1 : i"
        >
          <span class="text-[15px] font-semibold text-fg">{{ item.question }}</span>
          <AppIcon :path="open === i ? mdiMinus : mdiPlus" :size="20" class="shrink-0 text-fg-muted" />
        </button>
        <p
          v-show="open === i"
          :id="`help-faq-panel-${item.id}`"
          role="region"
          :aria-labelledby="`help-faq-${item.id}`"
          class="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-fg"
        >
          {{ item.answer }}
        </p>
      </li>
    </ul>

    <div v-else class="flex flex-col items-center gap-3 py-8 text-center">
      <p class="text-sm text-fg-muted">{{ t("guide.help.faq.empty") }}</p>
      <CompanyButton variant="outline" size="sm" @click="emit('ask')">{{ t("guide.help.contact.open_ticket") }}</CompanyButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiMinus, mdiPlus } from "@mdi/js";
import type { HelpFaq } from "~/composables/useGuideHelp";

const props = defineProps<{ items: HelpFaq[]; loading?: boolean }>();
const emit = defineEmits<{ ask: [] }>();

const { t } = useI18n();
const localePath = useLocalePath();

// First question open; reset whenever the list is filtered.
const open = ref(0);
watch(() => props.items, () => (open.value = 0));
</script>
