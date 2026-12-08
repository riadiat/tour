<template>
  <!-- Live countdown to `target`. Rendered client-side only (the server can't
       know the visitor's "now"), and hidden once the moment has passed. -->
  <ClientOnly>
    <div v-if="parts" class="flex flex-col gap-2">
      <span class="text-sm font-bold">{{ t("exhibitions.starts_in") }}</span>
      <div class="flex gap-2" role="timer" :aria-label="t('exhibitions.starts_in')">
        <div
          v-for="part in parts"
          :key="part.key"
          class="flex min-w-[52px] flex-col items-center rounded-control bg-white/15 px-1.5 py-2"
        >
          <span class="text-xl font-bold tabular-nums" dir="ltr">{{ part.value }}</span>
          <span class="text-[11px] opacity-80">{{ t(`exhibitions.units.${part.key}`) }}</span>
        </div>
      </div>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
const props = defineProps<{ target: string }>();

const { t } = useI18n();

const now = ref(Date.now());
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 1000)));
onBeforeUnmount(() => clearInterval(timer));

const parts = computed(() => {
  const diff = new Date(props.target).getTime() - now.value;
  if (!Number.isFinite(diff) || diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return [
    { key: "days", value: pad(Math.floor(s / 86400)) },
    { key: "hours", value: pad(Math.floor((s % 86400) / 3600)) },
    { key: "minutes", value: pad(Math.floor((s % 3600) / 60)) },
    { key: "seconds", value: pad(s % 60) },
  ];
});
</script>
