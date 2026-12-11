<template>
  <section class="flex flex-col gap-4">
    <div class="flex flex-col gap-1">
      <h2 class="text-xl font-bold text-primary-darkest">{{ t("support.visitor.title") }}</h2>
      <p class="text-meta text-fg-muted">{{ t("support.visitor.subtitle") }}</p>
    </div>

    <p
      v-if="sent"
      class="rounded-tile border border-success/40 bg-success/10 px-4 py-3 text-sm text-success-deep"
      role="status"
    >
      {{ t("support.new.sent") }}
    </p>

    <SupportCenter area="visitor" @sent="sent = true" />
  </section>
</template>

<script setup lang="ts">
// The traveller's help desk (`/profile?section=help`): the same Jawlat support
// paths as the guide and company dashboards; the server knows the account type.
const { t } = useI18n();
const sent = ref(false);
</script>
