<template>
  <section class="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
    <h2 class="text-lg font-bold text-fg">{{ t("guide.help.contact.title") }}</h2>
    <p class="text-[13px] leading-relaxed text-fg-muted">{{ info.hours || t("guide.help.contact.hours") }}</p>

    <CompanyButton class="w-full" :icon="mdiPlus" @click="emit('open-ticket')">
      {{ t("guide.help.contact.open_ticket") }}
    </CompanyButton>

    <!-- Each channel shows only when the admin has set it. -->
    <a
      v-if="links.phone"
      :href="links.phone"
      class="flex flex-col rounded-[12px] bg-danger/10 px-3.5 py-2.5 transition hover:bg-danger/15"
    >
      <span class="text-sm font-bold text-danger">🚨 {{ t("guide.help.contact.emergency") }}</span>
      <span class="text-xs text-fg-muted">{{ t("guide.help.contact.emergency_desc") }}</span>
    </a>
    <a
      v-if="links.whatsapp"
      :href="links.whatsapp"
      target="_blank"
      rel="noopener"
      class="flex flex-col rounded-[12px] bg-surface-muted px-3.5 py-2.5 transition hover:bg-primary/10"
    >
      <span class="text-sm font-bold text-fg">{{ t("guide.help.contact.chat") }}</span>
      <span class="text-xs text-fg-muted">{{ t("guide.help.contact.chat_desc") }}</span>
    </a>
    <a
      v-if="links.email"
      :href="links.email"
      class="flex flex-col rounded-[12px] bg-surface-muted px-3.5 py-2.5 transition hover:bg-primary/10"
    >
      <span class="text-sm font-bold text-fg">{{ t("guide.help.contact.email") }}</span>
      <span class="text-xs text-fg-muted" dir="ltr">{{ info.email }}</span>
    </a>
  </section>
</template>

<script setup lang="ts">
import { mdiPlus } from "@mdi/js";

const emit = defineEmits<{ "open-ticket": [] }>();

const { t } = useI18n();
const { info, links } = useContactInfo();
</script>
