<template>
  <div class="flex flex-col gap-6">
    <CompanyPageHeader :title="greeting" :subtitle="subtitle">
      <template #actions>
        <CompanyButton :icon="mdiPlus" :to="to('/tours/new')">{{ t("company.home.add_tour") }}</CompanyButton>
        <CompanyButton variant="outline" :to="to('/requests')">{{ t("company.home.new_offer") }}</CompanyButton>
      </template>
    </CompanyPageHeader>

    <CompanyLoadState
      v-if="error || (pending && !loaded)"
      :pending="pending"
      :error="error"
      :rows="2"
      row-class="h-[110px]"
      @retry="refresh()"
    />

    <template v-else>
      <CompanyStatGrid :stats="stats" />

      <!-- Bookings needing action lead on the start edge; upcoming tours trail. -->
      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <CompanyHomeActions :items="actions" />
        <CompanyHomeUpcoming :items="upcoming" />
      </div>

      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <CompanyHomeRevenue :bars="bars" :loading="reportsPending" />
        <CompanyHomeReviews :items="reviews" :loading="reviewsPending" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { mdiPlus } from "@mdi/js";

definePageMeta({ layout: "company", middleware: "auth", role: "company" });

const { t, locale } = useI18n();
const { to, user } = useCompanyDashboard();
const { company, stats, upcoming, actions, bars, reviews, pending, error, reviewsPending, reportsPending, refresh } =
  useCompanyHome();

const loaded = computed(() => !!company.value.name || stats.value.some((s) => s.value !== "—"));

const greeting = computed(() => `${t("company.home.welcome", { name: company.value.name || user.value.name })} 👋`);

const subtitle = computed(() => {
  const until = company.value.licenseUntil;
  if (!until) return t("company.home.subtitle");
  const date = formatDisplayDate(until, locale.value, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" });
  return `${t("company.home.subtitle")} · ${t("company.home.license_until", { date })}`;
});

useSeoMeta({ title: () => t("company.nav.dashboard") });
</script>
