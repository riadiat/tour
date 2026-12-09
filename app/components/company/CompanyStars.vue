<template>
  <span class="inline-flex whitespace-nowrap text-sm leading-none" role="img" :aria-label="t('company.reviews.rating_label', { value })">
    <!-- Filled stars first (start edge), then the empty ones. The hollow ☆
         glyph renders filled in Cairo, so empty stars are a muted ★. -->
    <span v-for="i in 5" :key="i" aria-hidden="true" :class="i <= full ? 'text-warning' : 'text-fg-subtle/40'">★</span>
  </span>
</template>

<script setup lang="ts">
// Five-star rating, as drawn in the design.
const props = defineProps<{ value: number }>();
const { t } = useI18n();
const full = computed(() => Math.max(0, Math.min(5, Math.round(props.value))));
</script>
