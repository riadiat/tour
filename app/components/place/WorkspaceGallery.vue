<template>
  <div>
    <!-- Main photo + 2×2 thumbs (lg). Below lg the thumbs sit under the main
         photo in a 4-up row; a single photo spans the full width. -->
    <div class="flex flex-col gap-2.5 md:gap-4 lg:h-[460px] lg:flex-row">
      <button
        type="button"
        class="group relative h-[220px] overflow-hidden rounded-xl bg-surface-muted sm:h-[320px] lg:h-full lg:flex-[1.35] lg:rounded-card"
        :aria-label="t('workspaces.gallery.open', { n: 1, total: images.length })"
        @click="open(0)"
      >
        <NuxtImg
          v-if="images[0]"
          :src="images[0]"
          :alt="alt"
          width="760"
          height="460"
          format="webp"
          preload
          fetchpriority="high"
          sizes="100vw lg:760px"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
        />
        <span v-if="thumbs.length === 0 && images.length > 1" class="more-badge">
          <AppIcon :path="mdiImageMultipleOutline" :size="18" />
          {{ t("workspaces.gallery.more", { count: images.length - 1 }) }}
        </span>
      </button>

      <div
        v-if="thumbs.length"
        class="grid gap-2.5 md:gap-4 lg:flex-1"
        :class="GRID[thumbs.length]"
      >
        <button
          v-for="(img, i) in thumbs"
          :key="img"
          type="button"
          class="group relative h-[72px] overflow-hidden rounded-lg bg-surface-muted sm:h-[120px] lg:h-auto lg:rounded-card"
          :class="{ 'lg:col-span-2': thumbs.length === 3 && i === 0 }"
          :aria-label="t('workspaces.gallery.open', { n: i + 2, total: images.length })"
          @click="open(i + 1)"
        >
          <NuxtImg
            :src="img"
            alt=""
            width="360"
            height="222"
            format="webp"
            loading="lazy"
            sizes="25vw lg:360px"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
          <span v-if="i === thumbs.length - 1 && extra > 0" class="more-badge">
            <AppIcon :path="mdiImageMultipleOutline" :size="16" class="hidden sm:block" />
            +{{ extra }}
          </span>
        </button>
      </div>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200"
        enter-from-class="opacity-0"
        leave-active-class="transition duration-150"
        leave-to-class="opacity-0"
      >
        <div
          v-if="index !== null"
          class="fixed inset-0 z-[60] flex items-center justify-center bg-[rgb(6_36_27/0.92)] p-4"
          role="dialog"
          aria-modal="true"
          :aria-label="alt"
          @click.self="close"
        >
          <img
            :src="images[index]"
            :alt="`${alt} (${index + 1}/${images.length})`"
            class="max-h-[80vh] max-w-full rounded-card object-contain"
          />

          <button ref="closeBtn" type="button" class="lb-btn start-4 top-4 size-11" :aria-label="t('workspaces.close')" @click="close">
            <AppIcon :path="mdiClose" :size="22" />
          </button>
          <template v-if="images.length > 1">
            <button type="button" class="lb-btn start-4 top-1/2 size-12 -translate-y-1/2" :aria-label="t('place.prev_image')" @click="step(-1)">
              <AppIcon :path="mdiChevronRight" :size="26" class="ltr:rotate-180" />
            </button>
            <button type="button" class="lb-btn end-4 top-1/2 size-12 -translate-y-1/2" :aria-label="t('place.next_image')" @click="step(1)">
              <AppIcon :path="mdiChevronLeft" :size="26" class="ltr:rotate-180" />
            </button>
            <span class="absolute bottom-4 end-4 rounded-full bg-black/50 px-3 py-1 text-[13px] font-bold text-white" dir="ltr">
              {{ index + 1 }} / {{ images.length }}
            </span>
          </template>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronLeft, mdiChevronRight, mdiClose, mdiImageMultipleOutline } from "@mdi/js";

const props = defineProps<{ images: string[]; alt: string }>();

const { t } = useI18n();

const thumbs = computed(() => props.images.slice(1, 5));

// Thumb grid per count, so 1–3 thumbs still fill the column without gaps
// (3 → the first thumb spans the top row on lg).
const GRID: Record<number, string> = {
  1: "grid-cols-1 lg:grid-rows-1",
  2: "grid-cols-2 lg:grid-cols-1 lg:grid-rows-2",
  3: "grid-cols-3 lg:grid-cols-2 lg:grid-rows-2",
  4: "grid-cols-4 lg:grid-cols-2 lg:grid-rows-2",
};
const extra = computed(() => Math.max(0, props.images.length - 5));

const index = ref<number | null>(null);
const closeBtn = ref<HTMLButtonElement | null>(null);
let opener: HTMLElement | null = null;

function open(i: number) {
  opener = document.activeElement as HTMLElement | null;
  index.value = i;
  document.documentElement.style.overflow = "hidden";
  nextTick(() => closeBtn.value?.focus());
}

function close() {
  index.value = null;
  document.documentElement.style.overflow = "";
  opener?.focus();
}

// dir 1 = next. Wraps around at both ends.
function step(dir: 1 | -1) {
  if (index.value === null) return;
  const n = props.images.length;
  index.value = (index.value + dir + n) % n;
}

function onKey(e: KeyboardEvent) {
  if (index.value === null) return;
  const rtl = document.documentElement.dir === "rtl";
  if (e.key === "Escape") close();
  else if (e.key === "ArrowRight") step(rtl ? -1 : 1);
  else if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
}

onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  if (index.value !== null) document.documentElement.style.overflow = "";
});
</script>

<style scoped>
.more-badge {
  @apply absolute bottom-2.5 end-2.5 inline-flex items-center gap-1.5 rounded-[10px] bg-primary-deep/85 px-2.5 py-1.5 text-[13px] font-bold text-white sm:bottom-3 sm:end-3;
}
.lb-btn {
  @apply absolute flex items-center justify-center rounded-full bg-black/45 text-white transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white;
}
</style>
