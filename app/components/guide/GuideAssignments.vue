<template>
  <section class="rounded-panel border border-border bg-surface p-5 sm:p-6">
    <div class="flex items-center justify-between gap-3 pb-2">
      <h2 class="text-xl font-bold text-primary-darkest">
        {{ t("guide.assignments_title") }}
      </h2>
      <NuxtLink :to="localePath('/guide/assignments')" class="shrink-0 text-sm font-semibold text-primary-deep hover:underline">
        {{ t("guide.view_all") }}
      </NuxtLink>
    </div>

    <div v-if="pending && !loaded" class="flex flex-col gap-3 py-2" aria-busy="true">
      <div v-for="n in 2" :key="n" class="h-14 animate-pulse rounded-xl bg-surface-muted" />
    </div>
    <p v-else-if="error && !loaded" class="py-6 text-sm text-fg-muted">{{ t("guide.assignments.load_error") }}</p>
    <p v-else-if="!requests.length" class="py-6 text-sm text-fg-muted">{{ t("guide.assignments.empty") }}</p>

    <ul v-else class="divide-y divide-border">
      <li
        v-for="request in requests"
        :key="request.id"
        class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
      >
        <!-- Title + company + facts lead on the start (right). -->
        <div class="min-w-0">
          <h3 class="font-bold text-primary-darkest">{{ request.title }}</h3>
          <p class="mt-1 text-sm text-fg-muted">
            {{ [request.company, request.when].filter(Boolean).join(" · ") }}
          </p>
        </div>

        <!-- Opens the request on the assignments page, where it can be answered. -->
        <NuxtLink
          :to="localePath({ path: '/guide/assignments', query: { id: request.id } })"
          class="shrink-0 rounded-xl bg-primary-fill px-5 py-2.5 text-center text-sm font-bold text-white transition hover:brightness-105"
        >
          {{ t("guide.assignments.view_details") }}
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
// Dashboard preview of the newest assignment requests (first three awaiting a reply).
const { t } = useI18n();
const localePath = useLocalePath();
const { items, loaded, pending, error } = useGuideAssignments();

const requests = computed(() => items.value.filter((i) => i.status === "new").slice(0, 3));
</script>
