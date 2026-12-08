<template>
  <div class="bg-bg">
    <div class="mx-auto max-w-container px-4 py-12 md:px-8 lg:px-12 lg:py-16">
      <div class="flex flex-col gap-8 lg:flex-row lg:gap-10">
        <!-- Main content (RTL: start / right) -->
        <div class="min-w-0 flex-1">
          <div class="flex flex-col gap-10 md:gap-12">
            <!-- The three policies from GET tours/cancellation-policies; each
                 tour uses one of them (shown on its page and at checkout). -->
            <p class="rounded-surface border border-primary/20 bg-primary/5 p-4 text-sm leading-7 text-fg" role="note">
              {{ t("legal.refund.per_tour_note") }}
            </p>

            <div v-if="pending && !policies?.length" class="flex flex-col gap-4" aria-busy="true">
              <div v-for="n in 3" :key="n" class="h-40 animate-pulse rounded-card bg-surface-muted" />
            </div>
            <p v-else-if="error || !policies?.length" class="refund-body" role="status">
              {{ t("legal.refund.load_error") }}
            </p>
            <template v-else>
              <section v-for="p in policies" :id="`policy-${p.value}`" :key="p.value" class="scroll-mt-24">
                <h2 class="refund-heading">{{ t("legal.refund.policy_heading", { label: p.label }) }}</h2>
                <p v-if="p.summary" class="refund-body mt-3">{{ p.summary }}</p>
                <LegalRefundTable v-if="p.rows.length" class="mt-5" :rows="p.rows" />
              </section>
            </template>

            <!-- Organizer cancels -->
            <section>
              <h2 class="refund-heading">{{ t("legal.refund.organizer.title") }}</h2>
              <p class="refund-body mt-4">{{ t("legal.refund.organizer.body") }}</p>
            </section>

            <!-- Weather & emergencies -->
            <section>
              <h2 class="refund-heading">{{ t("legal.refund.weather.title") }}</h2>
              <p class="refund-body mt-4">{{ t("legal.refund.weather.body") }}</p>
            </section>

            <!-- How to request a cancellation -->
            <section>
              <h2 class="refund-heading">{{ t("legal.refund.how.title") }}</h2>
              <ul class="mt-4 flex flex-col gap-3.5">
                <li
                  v-for="(step, i) in howSteps"
                  :key="i"
                  class="flex items-start gap-2.5"
                >
                  <span
                    class="mt-[0.7em] size-[7px] shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <span class="refund-body">{{ step }}</span>
                </li>
              </ul>
            </section>

            <!-- Paid guides -->
            <section>
              <h2 class="refund-heading">{{ t("legal.refund.guides.title") }}</h2>
              <p class="refund-body mt-4">{{ t("legal.refund.guides.body") }}</p>
            </section>
          </div>
        </div>

        <!-- Sidebar (RTL: end / left) -->
        <div class="w-full shrink-0 lg:w-[300px]">
          <LegalSidebar active="refund" class="lg:sticky lg:top-24" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CancellationPolicy } from "~/utils/cancellation";

const { t, tm, rt, locale } = useI18n();

// GET tours/cancellation-policies → the platform's three policies, each with
// `tiers[]` turned into "when / refund" rows (utils/cancellation).
const api = useApi();
const { data, pending, error } = await useAsyncData(
  () => `cancellation-policies-${locale.value}`,
  () => api<{ data: CancellationPolicy[] }>("tours/cancellation-policies").then((r) => r.data ?? []),
  { watch: [locale] }
);
const policies = computed(() => (data.value ?? []).map((p) => ({ ...p, rows: cancellationRows(p, t) })));

const howSteps = computed(() =>
  (tm("legal.refund.how.steps") as unknown[]).map((m) => rt(m as never))
);
</script>

<style scoped lang="postcss">
.refund-heading {
  font-weight: 700;
  font-size: 1.375rem;
  line-height: 1.4;
  color: rgb(var(--c-brand-deep));
}

.refund-body {
  font-size: 1.0625rem;
  line-height: 1.9;
  color: rgb(var(--c-fg-muted));
}

@media (min-width: 768px) {
  .refund-heading {
    font-size: 1.625rem;
  }
  .refund-body {
    font-size: 1.125rem;
  }
}
</style>
