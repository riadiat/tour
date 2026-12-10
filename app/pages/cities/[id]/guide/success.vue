<template>
  <CityGuidePurchased
    v-if="guide && order && isPaid"
    :guide="guide"
    :order="order"
    :downloading="downloading"
    :download-error="downloadError"
    @download="onDownload"
  />

  <section v-else class="bg-bg">
    <div class="mx-auto max-w-container px-4 py-10 md:px-8 md:py-16">
      <!-- Waiting for the gateway to confirm the payment. -->
      <div
        v-if="order && !timedOut"
        class="grid place-items-center rounded-card border border-border bg-surface px-6 py-14 text-center md:py-20"
        role="status"
        aria-live="polite"
      >
        <span class="grid size-16 place-items-center rounded-full bg-primary/10 text-primary-deep">
          <AppIcon :path="mdiProgressClock" :size="32" class="animate-pulse" />
        </span>
        <h1 class="mt-5 text-2xl font-bold text-fg">{{ t("cities.guide.success.pending_title") }}</h1>
        <p class="mt-2 max-w-md text-fg-muted">{{ t("cities.guide.success.pending_body") }}</p>
      </div>

      <!-- No order, someone else's order, or still unpaid after polling. -->
      <AppComingSoon
        v-else
        heading="h1"
        :title="t('cities.guide.success.not_found')"
        :body="t('cities.guide.subtitle')"
        :to="localePath(`/cities/${id}/guide`)"
        :cta="t('cities.guide.success.back')"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
// Post-purchase city guide page (/cities/[id]/guide/success?order=G-…).
// The gateway returns the buyer here with the order number (BACKEND_REQUESTS.md
// #3); until that's settled, the order number may also sit in the
// `city_guide_order_{regionId}` cookie. The order is polled until
// `status.value === "paid"` (download_url stays null until then).
import { mdiProgressClock } from "@mdi/js";

definePageMeta({ middleware: "auth" });

const route = useRoute();
const { t } = useI18n();
const localePath = useLocalePath();

const id = computed(() => String(route.params.id));
const orderCookie = useCookie<string | null>(cityGuideOrderCookie(id.value));
const orderNumber = computed(() => String(route.query.order ?? orderCookie.value ?? ""));

const [{ data: guide }, { data: order, refresh, download }] = await Promise.all([
  useCityGuide(id),
  useCityGuideOrder(orderNumber),
]);

const isPaid = computed(() => order.value?.status?.value === "paid");

// Poll every 3s while the payment is pending; give up after ~2 minutes.
const POLL_MS = 3000;
const MAX_POLLS = 40;
const timedOut = ref(false);
let timer: ReturnType<typeof setInterval> | undefined;
let polls = 0;

function stopPolling() {
  if (timer) clearInterval(timer);
  timer = undefined;
}

onMounted(() => {
  if (!order.value || isPaid.value) return;
  timer = setInterval(async () => {
    polls += 1;
    await refresh();
    if (isPaid.value || !order.value) stopPolling();
    else if (polls >= MAX_POLLS) {
      stopPolling();
      timedOut.value = true;
    }
  }, POLL_MS);
});
onBeforeUnmount(stopPolling);

const downloading = ref(false);
const downloadError = ref<string | null>(null);

async function onDownload() {
  if (downloading.value || !order.value) return;
  downloading.value = true;
  downloadError.value = null;
  const result = await download(`${guide.value?.title || "city-guide"}-${order.value.order_number}.pdf`);
  downloading.value = false;
  if (result === "limit") downloadError.value = t("cities.guide.success.download_limit");
  else if (result === "failed") downloadError.value = t("cities.guide.success.download_failed");
}

useSeoMeta({
  title: () =>
    isPaid.value
      ? t("cities.guide.success.seo_title", { city: guide.value?.name ?? "" })
      : t("cities.guide.success.pending_title"),
});
useHead({ meta: [{ name: "robots", content: "noindex" }] });
</script>
