<template>
  <!-- "Experiences near Diriyah" cross-sell: three compact image cards with a
       title and from-price. Stacks on mobile, three-up from small screens. -->
  <div class="rounded-card border border-border bg-surface p-6 shadow-card">
    <h2 class="text-lg font-bold text-fg">{{ t("checkout.confirmed.related.title") }}</h2>
    <p class="mt-0.5 text-sm text-fg-muted">{{ t("checkout.confirmed.related.subtitle") }}</p>

    <ul class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
      <li v-for="item in items" :key="item.key" class="flex flex-col gap-1.5">
        <NuxtImg
          :src="item.image"
          :alt="t(`checkout.confirmed.related.items.${item.key}.title`)"
          width="220"
          height="90"
          class="h-[90px] w-full rounded-surface object-cover"
        />
        <p class="text-[13px] font-bold text-fg">
          {{ t(`checkout.confirmed.related.items.${item.key}.title`) }}
        </p>
        <p class="text-xs text-fg-muted">
          {{ t(`checkout.confirmed.related.items.${item.key}.price`) }}
        </p>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n();

const items = [
  { key: "coffee", image: "/hero/riyadh.png" },
  { key: "sadu", image: "/hero/alula.png" },
  { key: "dinner", image: "/hero/hegra.png" },
] as const;
</script>
