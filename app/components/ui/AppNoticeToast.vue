<template>
  <!-- One-shot notice after a redirect (e.g. checkout → /tours). Fixed at the
       top, centred; logical utilities keep the close button on the end edge. -->
  <Transition
    enter-from-class="-translate-y-3 opacity-0"
    leave-to-class="-translate-y-3 opacity-0"
    enter-active-class="transition duration-200"
    leave-active-class="transition duration-200"
  >
    <div
      v-if="message"
      class="fixed inset-x-0 top-20 z-[60] flex justify-center px-4"
      role="status"
      aria-live="polite"
    >
      <div
        class="flex max-w-md items-start gap-3 rounded-surface bg-fg px-4 py-3 text-sm font-semibold text-bg shadow-dropdown"
      >
        <AppIcon :path="mdiInformationOutline" :size="18" class="mt-0.5 shrink-0" />
        <span class="flex-1 text-start">{{ message }}</span>
        <button
          type="button"
          class="-m-1 shrink-0 rounded-full p-1 opacity-80 transition hover:opacity-100"
          :aria-label="t('common.close')"
          @click="key = null"
        >
          <AppIcon :path="mdiClose" :size="16" />
        </button>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { mdiClose, mdiInformationOutline } from "@mdi/js";

// Redirects that need to tell the visitor why (checkout without a tour/date,
// a past or sold-out date) add `?notice=<key>`. Only these keys are shown, so
// the URL can't inject arbitrary text. The key is dropped from the URL once
// shown, so a reload or a shared link doesn't repeat it.
const NOTICES = ["pick_tour", "slot_past", "sold_out"] as const;
type NoticeKey = (typeof NOTICES)[number];

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const key = ref<NoticeKey | null>(null);
const message = computed(() => (key.value ? t(`notice.${key.value}`) : ""));

let timer: ReturnType<typeof setTimeout> | undefined;

function parse(raw: unknown): NoticeKey | null {
  const value = String(Array.isArray(raw) ? raw[0] : (raw ?? ""));
  return (NOTICES as readonly string[]).includes(value) ? (value as NoticeKey) : null;
}

/** Client only: auto-hide, and drop `notice` from the URL (other params kept). */
function settle() {
  clearTimeout(timer);
  timer = setTimeout(() => (key.value = null), 6000);
  if (route.query.notice !== undefined) {
    const { notice: _drop, ...rest } = route.query;
    router.replace({ query: rest });
  }
}

// Rendered during SSR after a server redirect (no flash); the watch covers
// redirects made on the client.
key.value = parse(route.query.notice);
onMounted(() => {
  if (key.value) settle();
});
watch(
  () => route.query.notice,
  (v) => {
    const next = parse(v);
    if (!next) return;
    key.value = next;
    settle();
  }
);
onBeforeUnmount(() => clearTimeout(timer));
</script>
