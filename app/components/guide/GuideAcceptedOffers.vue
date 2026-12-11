<template>
  <!-- Offers the client accepted: "Accepted offer — Riyadh, February 2027". -->
  <section v-if="acceptedItems.length" class="rounded-panel border border-primary/30 bg-primary/5 p-5 sm:p-6">
    <h2 class="mb-3 text-lg font-bold text-primary-darkest">{{ t("guide.accepted_offers.title") }}</h2>
    <ul class="flex flex-col gap-2">
      <li v-for="item in acceptedItems" :key="item.id">
        <NuxtLink
          :to="localePath(`/guide/requests/${item.id}`)"
          class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface px-4 py-3 text-sm transition hover:shadow-card"
        >
          <span class="font-semibold text-fg">
            {{ t("guide.accepted_offers.item", { place: [item.city, item.dates].filter(Boolean).join("، ") }) }}
          </span>
          <span v-if="item.group" class="text-fg-muted">{{ item.group }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
// Requests whose offer the client accepted (GET tours/guide/requests?status=accepted).
const { t } = useI18n();
const localePath = useLocalePath();
const { acceptedItems } = useGuideRequests("accepted");
</script>
