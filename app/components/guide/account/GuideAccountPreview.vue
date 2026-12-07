<template>
  <!-- How clients see the profile; mirrors the form as it's edited. -->
  <section class="flex flex-col items-center gap-3 rounded-card border border-border bg-surface p-5 text-center">
    <div class="flex w-full">
      <span class="rounded-lg bg-surface-muted px-2 py-0.5 text-xs font-bold text-fg-muted">
        {{ t("guide.account.preview.badge") }}
      </span>
    </div>

    <img v-if="photo" :src="photo" :alt="name" class="size-[88px] rounded-full object-cover" />
    <span v-else class="size-[88px] rounded-full bg-primary/10" aria-hidden="true" />

    <div class="flex flex-col items-center">
      <p class="text-xl font-bold text-fg">{{ name || "—" }}</p>
      <p v-if="headline" class="text-[13px] text-fg-muted">{{ headline }}</p>
    </div>

    <div v-if="licensed || female" class="flex flex-wrap items-center justify-center gap-1.5">
      <CompanyStatusBadge v-if="licensed" tone="success" :label="`✓ ${t('guide.account.preview.licensed')}`" />
      <CompanyStatusBadge v-if="female" tone="purple" :label="t('guide.account.preview.female')" />
    </div>

    <dl v-if="stats.length" class="flex w-full items-center justify-between rounded-xl bg-bg px-4 py-3">
      <div v-for="s in stats" :key="s.key" class="flex flex-col items-center">
        <dt class="order-2 text-xs text-fg-muted">{{ s.label }}</dt>
        <dd class="order-1 text-lg font-bold text-fg">{{ s.value }}</dd>
      </div>
    </dl>

    <p v-if="bio" class="w-full text-[13px] text-fg">{{ bio }}</p>

    <!-- Public link: shown only once the API gives the public id. -->
    <div
      v-if="link"
      class="flex w-full items-center justify-between gap-3 rounded-[10px] border border-border px-3 py-2 text-[13px] font-semibold"
    >
      <span class="min-w-0 truncate text-primary" dir="ltr">{{ link }}</span>
      <button type="button" class="shrink-0 text-fg transition hover:text-primary-deep" @click="copy">
        {{ copied ? t("guide.account.preview.copied") : t("guide.account.preview.copy") }}
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{
  name: string;
  headline: string;
  photo: string;
  bio: string;
  female: boolean;
  licensed: boolean;
  years: number | null;
  tours: number | null;
  rating: number | null;
  /** Full public URL, empty when unknown. */
  url: string;
}>();

const { t } = useI18n();

// Order follows the design: rating leads on the start edge.
const stats = computed(() =>
  [
    props.rating != null && props.rating > 0
      ? { key: "rating", value: `${props.rating.toFixed(1)} ★`, label: t("guide.account.preview.rating") }
      : null,
    props.tours != null ? { key: "tours", value: String(props.tours), label: t("guide.account.preview.tours") } : null,
    props.years != null ? { key: "years", value: String(props.years), label: t("guide.account.preview.years") } : null,
  ].filter((s): s is { key: string; value: string; label: string } => !!s)
);

const link = computed(() => props.url.replace(/^https?:\/\//, "").replace(/^www\./, ""));

const copied = ref(false);
async function copy() {
  try {
    await navigator.clipboard.writeText(props.url);
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch {
    /* clipboard blocked: the link stays visible to copy by hand */
  }
}
</script>
