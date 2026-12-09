<template>
  <nav class="flex flex-col gap-3" :aria-label="title">
    <h3 class="text-base font-bold text-primary">{{ title }}</h3>
    <ul class="flex flex-col gap-3">
      <!-- Default: plain route links. Slot: custom rows (e.g. contact details). -->
      <slot>
        <li v-for="link in links" :key="link.to + link.label">
          <NuxtLink :to="link.to" class="text-sm text-white/90 transition hover:text-primary">
            {{ link.label }}
          </NuxtLink>
        </li>
      </slot>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import type { FooterLink } from "~/composables/useFooterContent";

withDefaults(defineProps<{ title: string; links?: FooterLink[] }>(), { links: () => [] });
</script>
