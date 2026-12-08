<template>
  <section class="bg-surface py-14 md:py-20" aria-labelledby="home-partners-title">
    <div class="mx-auto flex max-w-container flex-col items-center gap-4 px-4 md:px-8">
      <!-- Header -->
      <div data-reveal="self" class="flex flex-col items-center gap-4 text-center">
        <h2
          id="home-partners-title"
          class="text-2xl font-extrabold text-fg sm:text-3xl md:text-[2.25rem]"
        >
          {{ t("home.partners.title") }}
        </h2>
        <p class="max-w-3xl text-sm text-fg-muted sm:text-base md:text-lg">
          {{ t("home.partners.subtitle") }}
        </p>
      </div>

      <!-- Sector filter: chips flow from the start edge, so "All" sits first on
           the right in RTL; the row wraps and centers on narrow screens. -->
      <CityFilterChips
        v-model="active"
        :filters="filters"
        tone="brand"
        size="md"
        class="justify-center pt-4"
      />

      <!-- Logo wall: 2 per row on phones, fixed 260px tiles from `sm` up that
           wrap and center (2 → 3 → 4 per row), matching the Figma layout. -->
      <ul
        v-if="partners.length"
        data-reveal="stagger"
        class="flex w-full flex-wrap justify-center gap-3 pt-6 sm:gap-5"
      >
        <li
          v-for="partner in partners"
          :key="partner.id"
          class="w-[calc(50%-0.375rem)] sm:w-[260px]"
        >
          <PartnerLogoCard :name="partner.name" :logo="partner.logo" />
        </li>
      </ul>
      <p v-else class="pt-6 text-sm text-fg-muted sm:text-base" role="status">
        {{ t("home.partners.empty") }}
      </p>

      <PartnerCta class="mt-6 w-full" />
    </div>
  </section>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { filters, active, partners } = usePartners();
</script>
