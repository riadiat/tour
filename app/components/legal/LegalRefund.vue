<template>
  <div class="bg-bg">
    <div class="mx-auto max-w-container px-4 py-12 md:px-8 lg:px-12 lg:py-16">
      <div class="flex flex-col gap-8 lg:flex-row lg:gap-10">
        <!-- Main content (RTL: start / right) -->
        <div class="min-w-0 flex-1">
          <div class="flex flex-col gap-10 md:gap-12">
            <!-- Each tour carries its own policy from the API (tour page +
                 checkout). Until the backend serves the platform policy too,
                 this page's tables are general guidance, and it says so
                 instead of claiming they match every tour. -->
            <p class="rounded-surface border border-primary/20 bg-primary/5 p-4 text-sm leading-7 text-fg" role="note">
              {{ t("legal.refund.per_tour_note") }}
            </p>

            <!-- Single-day tours table -->
            <section>
              <h2 class="refund-heading">{{ t("legal.refund.oneday.title") }}</h2>
              <LegalRefundTable class="mt-5" :rows="onedayRows" />
            </section>

            <!-- Multi-day trips table -->
            <section>
              <h2 class="refund-heading">{{ t("legal.refund.multiday.title") }}</h2>
              <LegalRefundTable class="mt-5" :rows="multidayRows" />
            </section>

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
const { t, tm, rt } = useI18n();

// vee/i18n arrays of objects: `tm` returns the raw message nodes, `rt` resolves
// each leaf to a string for the active locale.
const resolveRows = (key: string) =>
  (tm(key) as Array<Record<string, unknown>>).map((row) => ({
    when: rt(row.when as never),
    refund: rt(row.refund as never),
  }));

const onedayRows = computed(() => resolveRows("legal.refund.oneday.rows"));
const multidayRows = computed(() => resolveRows("legal.refund.multiday.rows"));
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
