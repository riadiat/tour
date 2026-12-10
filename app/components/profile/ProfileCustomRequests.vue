<template>
  <!-- "My custom requests": every request, by state (open / accepted / ended). -->
  <section class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-xl font-bold text-primary-darkest">{{ t("profile.requests_title") }}</h2>
      <div v-if="requests.length" class="flex flex-wrap items-center gap-2" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          role="tab"
          :aria-selected="tab.value === active"
          class="rounded-full px-4 py-2 text-sm transition"
          :class="tab.value === active ? 'bg-primary-darkest font-bold text-white' : 'bg-bg text-fg hover:bg-border'"
          @click="active = tab.value"
        >
          {{ tab.label }} ({{ tab.count }})
        </button>
      </div>
    </div>

    <ProfileCustomRequest
      v-for="r in visible"
      :key="r.code"
      :request="r"
      :accept="accept"
    />
    <ProfileCustomRequest v-if="!visible.length" :request="null" :empty-text="t(`profile.requests_empty_${active}`)" />
  </section>
</template>

<script setup lang="ts">
import type { CustomRequest, CustomRequestState } from "~/composables/useProfile";

const props = defineProps<{
  requests: CustomRequest[];
  accept?: (code: string, offerId: string) => Promise<void>;
}>();

const { t } = useI18n();

const STATES: CustomRequestState[] = ["open", "accepted", "ended"];
const count = (s: CustomRequestState) => props.requests.filter((r) => r.state === s).length;

const tabs = computed(() => STATES.map((value) => ({ value, label: t(`profile.requests_tabs.${value}`), count: count(value) })));

/** Starts on the first tab with something in it (open first). */
const active = ref<CustomRequestState>(STATES.find((s) => count(s) > 0) ?? "open");

const visible = computed(() => props.requests.filter((r) => r.state === active.value));
</script>
