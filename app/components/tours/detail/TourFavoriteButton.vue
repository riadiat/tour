<template>
  <div class="flex flex-col gap-1" :class="overlay ? 'relative items-center' : 'items-end'">
    <button
      type="button"
      class="inline-flex shrink-0 items-center justify-center rounded-full transition disabled:opacity-60"
      :class="[
        overlay
          ? 'size-10 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)] hover:scale-105'
          : 'size-11 border border-border bg-surface hover:border-danger/40 hover:bg-danger/5',
        favorite ? 'text-danger-deep' : overlay ? 'text-ink' : 'text-fg-muted',
      ]"
      :aria-pressed="favorite"
      :aria-label="favorite ? t('tours.favorite_remove') : t('tours.favorite_add')"
      :title="favorite ? t('tours.favorite_remove') : t('tours.favorite_add')"
      :disabled="busy"
      @click.stop.prevent="toggle"
    >
      <AppIcon :path="favorite ? mdiHeart : mdiHeartOutline" :size="overlay ? 20 : 22" />
    </button>
    <p
      v-if="error"
      class="text-xs text-danger-deep"
      :class="overlay && 'absolute top-full mt-1 w-max max-w-[200px] rounded-control bg-white px-2 py-1 shadow-dropdown'"
      role="alert"
    >
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { mdiHeart, mdiHeartOutline } from "@mdi/js";

/**
 * Heart toggle: `POST` / `DELETE tours/{id}/favorite`. Used on the tour page
 * and, as `overlay`, floating over a tour card's cover.
 * Signed-out visitors are sent to the login page, which brings them back here.
 */
const props = withDefaults(
  defineProps<{ tourId: string | number; initial: boolean; overlay?: boolean }>(),
  { overlay: false }
);

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const { isAuthenticated } = useAuth();
const { setTourFavorite } = useFavorites();

const favorite = ref(props.initial);
watch(
  () => props.initial,
  (v) => (favorite.value = v)
);
const busy = ref(false);
const error = ref<string | null>(null);

async function toggle() {
  if (!isAuthenticated.value) {
    await navigateTo(localePath({ path: "/login", query: { redirect: route.fullPath } }));
    return;
  }
  const next = !favorite.value;
  favorite.value = next; // optimistic
  error.value = null;
  busy.value = true;
  try {
    await setTourFavorite(props.tourId, next);
  } catch (err) {
    favorite.value = !next;
    error.value = rateLimitMessage(err, t) ?? t("tours.detail.favorite_error");
  } finally {
    busy.value = false;
  }
}
</script>
