<template>
  <div>
    <!-- Hero — shared dark teal band with breadcrumb/title/subtitle -->
    <LegalHero
      :breadcrumb="t('faq.breadcrumb')"
      :title="t('faq.hero_title')"
      :subtitle="t('faq.hero_subtitle')"
    />

    <!-- Body — two columns: accordion (start/right) + aside (end/left), natural RTL flow -->
    <section class="bg-surface">
      <div class="mx-auto w-full max-w-container px-4 py-12 md:px-8 md:py-16 lg:px-12">
        <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
          <!-- Main: category tabs + accordion -->
          <div>
            <!-- Category tabs — active chip leads the row (rightmost in RTL) -->
            <div
              class="flex flex-wrap gap-2"
              role="tablist"
              :aria-label="t('faq.categories_label')"
            >
              <button
                v-for="cat in categories"
                :key="cat.key"
                type="button"
                role="tab"
                :aria-selected="cat.key === activeCat"
                class="rounded-full px-5 py-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                :class="
                  cat.key === activeCat
                    ? 'bg-primary-darkest text-white'
                    : 'border border-border bg-surface text-fg-muted hover:border-primary/40 hover:text-fg'
                "
                @click="selectCategory(cat.key)"
              >
                {{ t(`faq.categories.${cat.key}`) }}
              </button>
            </div>

            <!-- Accordion — single-open; first item of the active category opens by default -->
            <ul class="mt-7 flex flex-col gap-4">
              <li
                v-for="(key, i) in activeItems"
                :key="key"
                class="overflow-hidden rounded-card border bg-surface transition-colors"
                :class="open === i ? 'border-primary shadow-card' : 'border-border'"
              >
                <h3>
                  <button
                    :id="`faq-trigger-${key}`"
                    type="button"
                    class="flex w-full items-center gap-4 p-5 text-start transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-inset"
                    :aria-expanded="open === i"
                    :aria-controls="`faq-panel-${key}`"
                    @click="toggle(i)"
                  >
                    <span class="flex-1 text-base font-bold text-fg md:text-lg">
                      {{ t(`faq.items.${key}.q`) }}
                    </span>
                    <!-- Sign sits at the end (left in RTL): + when closed, − when open -->
                    <AppIcon
                      :path="open === i ? mdiMinus : mdiPlus"
                      :size="22"
                      class="shrink-0 text-primary-deep"
                    />
                  </button>
                </h3>

                <!-- Answer: grid-rows trick animates height with no JS measuring -->
                <div
                  :id="`faq-panel-${key}`"
                  role="region"
                  :aria-labelledby="`faq-trigger-${key}`"
                  class="grid transition-[grid-template-rows] duration-300 ease-state"
                  :class="open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
                >
                  <div class="overflow-hidden">
                    <p class="px-5 pb-5 text-sm leading-[1.9] text-fg-muted md:text-[0.9375rem]">
                      {{ t(`faq.items.${key}.a`) }}
                    </p>
                  </div>
                </div>
              </li>
            </ul>
          </div>

          <!-- Aside — shared "pages that matter" nav + help box -->
          <LegalSidebar active="faq" class="h-fit lg:sticky lg:top-24" />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { mdiPlus, mdiMinus } from "@mdi/js";

const { t } = useI18n();

// Category → item keys. Structure lives in code; copy is localized under
// `faq.categories.*` and `faq.items.*.{q,a}`. Keys are unique across categories.
const categories = [
  { key: "booking", items: ["book", "no_account", "price", "kids", "private", "guide"] },
  { key: "payment", items: ["pay_methods", "pay_timing", "pay_invoice"] },
  { key: "cancellation", items: ["cancel_how", "cancel_window", "cancel_refund"] },
  { key: "guides", items: ["guide_who", "guide_lang", "guide_rate"] },
] as const;

// FAQPage structured data: every question/answer the tabs on this page show.
usePageSeo({
  title: () => t("faq.seo_title"),
  description: () => t("faq.seo_description"),
  breadcrumbs: () => [{ name: t("faq.breadcrumb") }],
  jsonLd: () => ({
    "@type": "FAQPage",
    mainEntity: categories.flatMap((c) =>
      c.items.map((key) => ({
        "@type": "Question",
        name: t(`faq.items.${key}.q`),
        acceptedAnswer: { "@type": "Answer", text: t(`faq.items.${key}.a`) },
      }))
    ),
  }),
});

const activeCat = ref<string>("booking");
const activeItems = computed(
  () => categories.find((c) => c.key === activeCat.value)?.items ?? []
);

// Single-open accordion; click an open item again to collapse it.
const open = ref<number | null>(0);

function selectCategory(key: string) {
  if (key === activeCat.value) return;
  activeCat.value = key;
  open.value = 0; // open the first question of the newly selected category
}

function toggle(i: number) {
  open.value = open.value === i ? null : i;
}
</script>
