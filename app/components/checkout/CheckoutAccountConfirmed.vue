<template>
  <!-- Account card after the guest just created their account & verified their
       phone. The phone field carries a green "verified" badge; both values are
       read-only. The page pairs this with a success CheckoutNotice banner. -->
  <section class="rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 md:p-6">
    <div class="flex flex-col gap-1">
      <h1 class="text-xl font-bold text-fg sm:text-2xl">{{ t("checkout.account.confirmed_title") }}</h1>
      <p class="text-sm text-fg-muted">{{ t("checkout.account.confirmed_subtitle") }}</p>
    </div>

    <!-- Phone leads on the start edge (right in RTL), name on the end edge. -->
    <div class="mt-5 grid gap-4 sm:grid-cols-2">
      <CheckoutDisplayField
        v-if="phone"
        :label="t('checkout.account.phone_label')"
        :model-value="phone"
        readonly
      >
        <template #suffix>
          <span class="text-xs font-bold text-success">{{ t("checkout.account.verified_badge") }}</span>
        </template>
      </CheckoutDisplayField>

      <CheckoutDisplayField
        v-if="name"
        :label="t('checkout.account.name_label')"
        :model-value="name"
        readonly
      />
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{ phone?: string | null }>();
const { t } = useI18n();
const { user } = useAuth();

const name = computed(() => user.value?.name ?? "");
const phone = computed(() => props.phone ?? "");
</script>
