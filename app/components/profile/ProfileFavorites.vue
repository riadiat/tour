<template>
  <section
    class="flex h-full flex-col gap-3.5 rounded-panel border border-border bg-surface p-5 sm:p-6"
  >
    <!-- Title on the start (right); total on the end. -->
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-xl font-bold text-primary-darkest">
        {{ t("profile.favorites_title") }}
      </h2>
      <!-- On the dashboard the total links to the full list (`?section=favorites`). -->
      <NuxtLink
        v-if="viewAllTo && shownCount > visible.length"
        :to="viewAllTo"
        class="text-sm font-semibold text-primary-deep transition hover:text-primary-deep"
      >
        {{ t("profile.view_all", { count: shownCount }) }}
      </NuxtLink>
      <span
        v-else-if="shownCount"
        class="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-deep"
      >
        {{ shownCount }}
      </span>
    </div>

    <p v-if="error" class="text-xs text-danger-deep" role="alert">{{ error }}</p>

    <!-- Empty state: a new account has no favorites (never demo content). -->
    <div v-if="!visible.length" class="flex flex-1 flex-col items-start justify-center gap-3 py-4 text-start">
      <p class="text-sm text-fg-muted">{{ t("profile.favorites_empty") }}</p>
      <NuxtLink
        :to="localePath('/tours')"
        class="text-sm font-semibold text-primary-deep transition hover:text-primary-deep"
      >
        {{ t("profile.favorites_browse") }}
      </NuxtLink>
    </div>

    <div v-else class="grid grid-cols-3 gap-3">
      <div v-for="(item, i) in visible" :key="item.id ?? i" class="relative">
        <NuxtLink
          :to="item.id ? localePath(`/tours/${item.id}`) : undefined"
          class="flex flex-col items-start gap-1.5 text-start"
        >
          <NuxtImg
            v-if="item.image"
            :src="item.image"
            :alt="item.title"
            width="130"
            height="110"
            format="webp"
            loading="lazy"
            class="h-24 w-full rounded-[14px] object-cover sm:h-28"
          />
          <div v-else class="h-24 w-full rounded-[14px] bg-primary/10 sm:h-28" />
          <p class="w-full truncate text-sm font-bold text-fg">{{ item.title }}</p>
          <p v-if="item.price" class="text-meta text-fg-muted">{{ item.price }}</p>
        </NuxtLink>
        <!-- Sibling of the link (not inside it), so it never opens the tour.
             44px hit area; the visible circle sits inside it. -->
        <button
          v-if="item.id"
          type="button"
          class="group absolute end-0 top-0 inline-flex size-11 items-center justify-center rounded-full"
          :aria-label="t('profile.favorite_remove')"
          :title="t('profile.favorite_remove')"
          @click.stop.prevent="remove(item.id)"
        >
          <span
            class="theme-light inline-flex size-8 items-center justify-center rounded-full bg-white text-danger-deep shadow-[0_2px_6px_rgba(0,0,0,0.12)] transition group-hover:scale-105"
          >
            <AppIcon :path="mdiHeart" :size="18" />
          </span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiHeart } from "@mdi/js";
import type { Favorite } from "~/composables/useProfile";
import type { RouteLocationRaw } from "vue-router";

const props = defineProps<{ favorites: Favorite[]; count: number; viewAllTo?: RouteLocationRaw }>();

const { t } = useI18n();
const localePath = useLocalePath();
const { setTourFavorite } = useFavorites();

// Optimistic removal: hide the card at once, un-hide it (same spot) if the
// DELETE fails. Once the data is refetched the tour is gone from the props,
// so it no longer counts against the total.
const hidden = ref(new Set<number>());
const visible = computed(() => props.favorites.filter((f) => !f.id || !hidden.value.has(f.id)));
const shownCount = computed(() =>
  Math.max(0, props.count - props.favorites.filter((f) => f.id && hidden.value.has(f.id)).length)
);
const error = ref<string | null>(null);

async function remove(id: number) {
  error.value = null;
  hidden.value = new Set(hidden.value).add(id);
  try {
    await setTourFavorite(id, false);
    // Pull the dashboard (next favourite, counts) and the full list fresh.
    refreshNuxtData(["my-dashboard", "my-favorites-all"]).catch(() => {});
  } catch (err) {
    const next = new Set(hidden.value);
    next.delete(id);
    hidden.value = next;
    error.value = rateLimitMessage(err, t) ?? t("tours.detail.favorite_error");
  }
}
</script>
