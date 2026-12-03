<template>
  <section
    class="bg-primary/10 py-14 md:py-20"
    aria-labelledby="home-faq-title"
  >
    <div class="mx-auto max-w-container px-4 md:px-8">
      <!-- Title (teal, centered) -->
      <h2
        id="home-faq-title"
        class="text-center text-3xl font-semibold capitalize leading-tight text-primary md:text-4xl lg:text-5xl"
      >
        {{ t("home.faq.title") }}
      </h2>

      <!-- Accordion -->
      <ul class="mx-auto mt-10 flex max-w-3xl flex-col gap-4 md:mt-16 md:max-w-4xl lg:max-w-6xl">
        <li
          v-for="(item, i) in items"
          :key="item.key"
          class="overflow-hidden rounded-[10px] bg-surface shadow-card"
        >
          <h3>
            <button
              type="button"
              class="group flex w-full items-center gap-3 px-5 py-5 text-start transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset md:px-8 md:py-6"
              :aria-expanded="open === i"
              :aria-controls="`faq-panel-${i}`"
              :id="`faq-trigger-${i}`"
              @click="toggle(i)"
            >
              <span class="flex-1 text-base font-normal text-fg md:text-lg lg:text-xl">
                {{ item.q }}
              </span>
              <!-- Chevron sits on the end (left in RTL): rotates open, nudges up
                   on hover, and springs down when its item opens. -->
              <AppIcon
                :path="mdiChevronDown"
                :size="24"
                class="shrink-0 text-primary transition-transform duration-300 ease-state group-active:scale-90"
                :class="open === i ? '-rotate-180' : 'group-hover:translate-y-0.5'"
              />
            </button>
          </h3>

          <!-- Answer: grid-rows trick animates height smoothly with no JS measuring -->
          <div
            :id="`faq-panel-${i}`"
            role="region"
            :aria-labelledby="`faq-trigger-${i}`"
            class="grid transition-[grid-template-rows] duration-300 ease-state"
            :class="open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
          >
            <div class="overflow-hidden">
              <p class="px-5 pb-5 text-sm leading-relaxed text-fg-muted md:px-8 md:pb-6 md:text-base">
                {{ item.a }}
              </p>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronDown } from "@mdi/js";

const { t } = useI18n();

// Live FAQ from GET /api/v1/tours/home (`faq`), falling back to the localized
// copy baked into the locale files when the endpoint is unavailable.
const { data: home } = useToursHome();

const KEYS = ["contract", "market", "online", "global", "feedback"] as const;

const items = computed(() => {
  const faq = home.value?.faq;
  if (faq?.length) {
    return faq.map((item, i) => ({ key: `api-${i}`, q: item.question, a: item.answer }));
  }
  return KEYS.map((key) => ({
    key,
    q: t(`home.faq.items.${key}.q`),
    a: t(`home.faq.items.${key}.a`),
  }));
});

// Single-open accordion; click an open item again to collapse it.
const open = ref<number | null>(0);
function toggle(i: number) {
  open.value = open.value === i ? null : i;
}
</script>
