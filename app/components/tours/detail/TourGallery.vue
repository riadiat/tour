<template>
  <!-- Photo gallery hero. RTL-first: the large image leads on the start edge
       (right in RTL) because it is the first grid child and the grid flows in
       the document direction. On phones we collapse to the hero image plus a
       "view all" button; the thumbnail grid appears from `sm` up. -->
  <section class="overflow-hidden rounded-card">
    <!-- Mobile: hero only -->
    <div class="relative h-64 sm:hidden">
      <NuxtImg
        :src="images[0]"
        :alt="alt"
        width="720"
        height="512"
        format="webp"
        fetchpriority="high"
        class="h-full w-full object-cover"
      />
      <button type="button" class="gallery-all" @click="$emit('viewAll')">
        <AppIcon :path="mdiImageMultipleOutline" :size="18" />
        {{ t("tours.detail.gallery_all") }}
      </button>
    </div>

    <!-- sm+: large image + 2×2 thumbnail grid -->
    <div class="hidden h-[400px] grid-cols-4 grid-rows-2 gap-2.5 sm:grid lg:h-[460px]">
      <div class="relative col-span-2 row-span-2 overflow-hidden rounded-surface">
        <NuxtImg
          :src="images[0]"
          :alt="alt"
          width="640"
          height="460"
          format="webp"
          fetchpriority="high"
          class="h-full w-full object-cover"
        />
      </div>

      <div
        v-for="(src, i) in thumbs"
        :key="src + i"
        class="relative overflow-hidden rounded-surface"
      >
        <NuxtImg
          :src="src"
          :alt="alt"
          width="330"
          height="224"
          format="webp"
          class="h-full w-full object-cover"
        />
        <!-- Last thumbnail carries the "+N photos" overlay / view-all action. -->
        <button
          v-if="i === thumbs.length - 1 && remaining > 0"
          type="button"
          class="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/55 text-white transition hover:bg-black/65"
          @click="$emit('viewAll')"
        >
          <AppIcon :path="mdiImageMultipleOutline" :size="24" />
          <span class="text-lg font-bold">+{{ remaining }}</span>
          <span class="text-xs">{{ t("tours.detail.gallery_all") }}</span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiImageMultipleOutline } from "@mdi/js";

const props = defineProps<{
  images: string[];
  /** Total number of photos available (drives the "+N" overlay). */
  total: number;
  alt: string;
}>();

defineEmits<{ viewAll: [] }>();

const { t } = useI18n();

// First image is the hero; the next four are the thumbnail grid.
const thumbs = computed(() => props.images.slice(1, 5));
const remaining = computed(() => Math.max(0, props.total - props.images.length));
</script>

<style scoped>
.gallery-all {
  @apply absolute bottom-3 end-3 inline-flex items-center gap-2 rounded-control bg-black/55 px-3 py-2 text-sm font-semibold text-white backdrop-blur;
}
</style>
