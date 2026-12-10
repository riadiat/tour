<template>
  <!-- Optional gifts from local brands and artisans. "Add to booking" toggles
       a gift into the booking card's total and the checkout link. -->
  <div class="text-start">
    <h2 class="text-2xl font-bold text-fg md:text-[32px]">{{ t("tours.detail.gifts_title") }}</h2>
    <p class="mt-3 text-base text-fg-muted md:text-lead">{{ t("tours.detail.gifts_subtitle") }}</p>

    <ul class="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <li
        v-for="gift in gifts"
        :key="gift.id"
        class="flex flex-col gap-2 rounded-card border bg-surface px-3.5 pb-4 pt-3.5 transition"
        :class="isAdded(gift.id) ? 'border-primary' : 'border-border'"
      >
        <div class="flex h-[150px] items-center justify-center overflow-hidden rounded-control bg-primary/10">
          <NuxtImg
            v-if="gift.image"
            :src="gift.image"
            :alt="gift.name"
            width="280"
            height="150"
            format="webp"
            loading="lazy"
            class="h-full w-full object-cover"
          />
          <AppIcon v-else :path="mdiGiftOutline" :size="44" class="text-primary-deep" />
        </div>
        <p class="text-lead font-bold text-fg">{{ gift.name }}</p>
        <p v-if="gift.seller" class="text-meta text-fg-muted">{{ gift.seller }}</p>
        <div class="mt-auto flex items-center justify-between gap-2">
          <span class="text-base font-bold text-fg">{{ priceOf(gift.price) }}</span>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-tile px-3.5 py-1.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
            :class="
              isAdded(gift.id)
                ? 'bg-primary-fill text-white hover:bg-primary-fill-hover'
                : 'bg-primary/10 text-primary-deep hover:bg-primary/20'
            "
            :aria-pressed="isAdded(gift.id)"
            @click="toggle(gift.id)"
          >
            <AppIcon :path="isAdded(gift.id) ? mdiCheck : mdiPlus" :size="16" />
            {{ isAdded(gift.id) ? t("tours.detail.gift_added") : t("tours.detail.gift_add") }}
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiGiftOutline, mdiPlus } from "@mdi/js";
import type { TourGift } from "~/composables/useTourDetail";

defineProps<{ gifts: TourGift[] }>();

/** Ids of the gifts added to the booking. */
const added = defineModel<string[]>({ default: () => [] });

const { t } = useI18n();

const isAdded = (id: string) => added.value.includes(id);
function toggle(id: string) {
  added.value = isAdded(id) ? added.value.filter((g) => g !== id) : [...added.value, id];
}

const priceOf = (n: number) => `${n.toLocaleString("en-US")} ${t("tours.currency")}`;
</script>
