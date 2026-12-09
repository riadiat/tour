<template>
  <div class="flex flex-col items-end gap-1">
    <button
      type="button"
      class="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface transition hover:border-danger/40 hover:bg-danger/5 disabled:opacity-60"
      :class="favorite ? 'text-danger' : 'text-fg-muted'"
      :aria-pressed="favorite"
      :aria-label="favorite ? t('tours.favorite_remove') : t('tours.favorite_add')"
      :title="favorite ? t('tours.favorite_remove') : t('tours.favorite_add')"
      :disabled="busy"
      @click="toggle"
    >
      <AppIcon :path="favorite ? mdiHeart : mdiHeartOutline" :size="22" />
    </button>
    <p v-if="error" class="text-xs text-danger" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { mdiHeart, mdiHeartOutline } from "@mdi/js";

/**
 * Heart toggle on the tour page: `POST` / `DELETE tours/{id}/favorite`.
 * Signed-out visitors are sent to the login page, which brings them back here.
 */
const props = defineProps<{ tourId: string; initial: boolean }>();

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
