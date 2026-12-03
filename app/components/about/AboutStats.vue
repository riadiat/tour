<template>
  <section
    ref="root"
    class="relative isolate overflow-hidden bg-gradient-to-br from-[#101828] via-[#0b4f4a] to-[#101828] py-20 text-white md:py-24"
    aria-labelledby="about-stats-title"
  >
    <span
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_50%,rgba(255,255,255,0.08),transparent_70%)]"
      aria-hidden="true"
    />

    <div class="relative mx-auto max-w-container px-4 md:px-8 lg:px-12">
      <h2 id="about-stats-title" class="mb-14 text-center text-3xl font-bold md:mb-20 md:text-5xl">
        {{ t("about.stats.title") }}
      </h2>

      <div class="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
        <div v-for="(stat, i) in STATS" :key="stat.key" class="flex flex-col items-center text-center">
          <p class="text-5xl font-bold leading-none text-primary md:text-7xl" dir="ltr">
            +{{ formatted(displayed[i] ?? 0) }}
          </p>
          <span class="mt-3 h-0.5 w-14 rounded bg-primary md:w-20" aria-hidden="true" />
          <p class="mt-3.5 text-base text-white/80 md:text-lg">
            {{ t(`about.stats.labels.${stat.key}`) }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// Four platform-wide counters from GET /user/statistics-network (via composable).
const STATS = [
  { key: "count_meetings" },
  { key: "count_courses" },
  { key: "count_partners" },
  { key: "count_members" },
] as const;

const { t } = useI18n();
const { data: statsData } = useNetworkStats();

const root = ref<HTMLElement | null>(null);
const displayed = ref<number[]>(STATS.map(() => 0));
const visible = shallowRef(false);
let done = false;

function formatted(n: number) {
  return Math.round(n).toLocaleString("en-US");
}

// Count-up eased with easeOutCubic once the section is visible AND data loaded.
function animateTo(targets: number[]) {
  const from = [...displayed.value];
  const duration = 1500;
  const start = performance.now();
  function tick(now: number) {
    const p = Math.min(1, (now - start) / duration);
    const e = 1 - Math.pow(1 - p, 3);
    displayed.value = targets.map((tg, i) => (from[i] ?? 0) + (tg - (from[i] ?? 0)) * e);
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

watchEffect(() => {
  if (visible.value && statsData.value && !done) {
    done = true;
    animateTo(STATS.map((s) => statsData.value?.[s.key] ?? 0));
  }
});

onMounted(() => {
  if (!root.value) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        visible.value = true;
        observer.disconnect();
      }
    },
    { threshold: 0.3 }
  );
  observer.observe(root.value);
});
</script>
