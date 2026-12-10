<template>
  <!-- Copy link + the main social networks. URLs are built on the client from
       window.location so SSR never needs to know the public origin. -->
  <div class="flex flex-wrap items-center gap-2" role="group" :aria-label="label">
    <button
      type="button"
      class="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-bold text-fg transition hover:border-primary hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
      @click="copy"
    >
      <AppIcon :path="copied ? mdiCheck : mdiLinkVariant" :size="18" />
      <span aria-live="polite">{{ copied ? t("common.share.copied") : t("common.share.copy") }}</span>
    </button>

    <a
      v-for="net in networks"
      :key="net.key"
      :href="net.href"
      target="_blank"
      rel="noopener noreferrer"
      class="flex size-11 items-center justify-center rounded-full border border-border bg-surface text-fg-muted transition hover:border-primary hover:text-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
      :aria-label="t('common.share.via', { network: net.name })"
    >
      <AppIcon :path="net.icon" :size="20" />
    </a>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiFacebook, mdiLinkVariant, mdiLinkedin, mdiTwitter, mdiWhatsapp } from "@mdi/js";

const props = defineProps<{ title: string; label?: string }>();

const { t } = useI18n();

// Filled after mount so server and client render the same markup.
const url = ref("");
onMounted(() => (url.value = window.location.href));

const networks = computed(() => {
  const u = encodeURIComponent(url.value);
  const text = encodeURIComponent(props.title);
  return [
    { key: "whatsapp", name: "WhatsApp", icon: mdiWhatsapp, href: `https://wa.me/?text=${text}%20${u}` },
    { key: "x", name: "X", icon: mdiTwitter, href: `https://twitter.com/intent/tweet?text=${text}&url=${u}` },
    { key: "facebook", name: "Facebook", icon: mdiFacebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { key: "linkedin", name: "LinkedIn", icon: mdiLinkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];
});

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  try {
    await navigator.clipboard.writeText(url.value || window.location.href);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 2000);
  } catch {
    // Clipboard blocked (insecure context / permissions): fall back to the OS sheet.
    navigator.share?.({ title: props.title, url: url.value }).catch(() => {});
  }
}

onBeforeUnmount(() => clearTimeout(timer));
</script>
