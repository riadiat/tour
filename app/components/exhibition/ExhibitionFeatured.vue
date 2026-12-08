<template>
  <!-- Featured exhibition banner: details on the start side, cover on the end
       side; stacks (cover on top) below lg. -->
  <article
    class="flex flex-col-reverse overflow-hidden rounded-[20px] bg-primary-darkest text-white shadow-card-hover lg:flex-row"
  >
    <div class="flex flex-1 flex-col gap-4 p-6 md:p-8 lg:p-10">
      <span
        v-if="exhibition.category"
        class="inline-flex self-start rounded-surface bg-white/15 px-3 py-1.5 text-xs font-bold"
      >
        {{ exhibition.category }}
      </span>

      <h3 class="text-xl font-bold leading-snug md:text-2xl lg:text-[28px]">{{ exhibition.title }}</h3>

      <p v-if="exhibition.description" class="line-clamp-3 max-w-2xl leading-relaxed text-white/85">
        {{ exhibition.description }}
      </p>

      <div class="flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/90">
        <span v-if="date" class="inline-flex items-center gap-1.5">
          <AppIcon :path="mdiCalendarBlankOutline" :size="18" class="opacity-75" />
          {{ date }}
        </span>
        <span v-if="exhibition.city" class="inline-flex items-center gap-1.5">
          <AppIcon :path="mdiMapMarkerOutline" :size="18" class="opacity-75" />
          {{ exhibition.city }}
        </span>
      </div>

      <ExhibitionCountdown v-if="exhibition.startsAt" :target="exhibition.startsAt" />

      <div class="mt-2 flex flex-wrap gap-3">
        <NuxtLink
          :to="localePath(`/exhibitions/${exhibition.id}`)"
          class="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-control bg-white px-6 font-bold text-primary-darkest transition hover:-translate-y-0.5 sm:flex-none"
        >
          {{ t("exhibitions.view_details") }}
          <span v-if="exhibition.price > 0" class="inline-flex items-center gap-1" dir="ltr">
            · {{ exhibition.price }} <AppRiyal :size="18" />
          </span>
          <span v-else>· {{ t("exhibitions.free") }}</span>
        </NuxtLink>
      </div>
    </div>

    <NuxtLink
      :to="localePath(`/exhibitions/${exhibition.id}`)"
      class="group relative block h-52 shrink-0 overflow-hidden bg-white/10 sm:h-64 lg:h-auto lg:w-[400px]"
      tabindex="-1"
      aria-hidden="true"
    >
      <NuxtImg
        v-if="exhibition.image"
        :src="exhibition.image"
        alt=""
        width="400"
        height="360"
        format="webp"
        class="absolute inset-0 h-full w-full object-cover transition duration-500 ease-state group-hover:scale-[1.04]"
      />
    </NuxtLink>
  </article>
</template>

<script setup lang="ts">
import { mdiCalendarBlankOutline, mdiMapMarkerOutline } from "@mdi/js";
import type { Exhibition } from "~/types";

const props = defineProps<{ exhibition: Exhibition }>();

const { t, locale } = useI18n();
const localePath = useLocalePath();

const date = computed(() => formatDisplayDate(props.exhibition.startsAt, locale.value, { day: "numeric", month: "long", year: "numeric", timeZone: EVENT_TIME_ZONE }));
</script>
