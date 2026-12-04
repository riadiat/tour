<template>
  <div class="bg-bg">
    <div class="mx-auto max-w-container px-4 py-12 md:px-8 lg:px-12 lg:py-16">
      <div class="flex flex-col gap-8 lg:flex-row lg:gap-10">
        <!-- Main content (RTL: start / right) -->
        <div class="min-w-0 flex-1">
          <!-- Loading skeleton -->
          <div v-if="pending" class="flex flex-col gap-3.5" aria-hidden="true">
            <span class="h-8 w-[45%] animate-pulse rounded-lg bg-surface-muted" />
            <span class="h-4 w-[92%] animate-pulse rounded bg-surface-muted" />
            <span class="h-4 w-[80%] animate-pulse rounded bg-surface-muted" />
            <span class="mt-6 h-8 w-[40%] animate-pulse rounded-lg bg-surface-muted" />
            <span class="h-4 w-[88%] animate-pulse rounded bg-surface-muted" />
            <span class="h-4 w-[70%] animate-pulse rounded bg-surface-muted" />
          </div>

          <!-- Error fallback (real fetch failure) -->
          <div
            v-else-if="hasError"
            class="flex flex-col items-start gap-4 py-6"
            role="alert"
          >
            <p class="text-lg text-fg-muted">{{ t("legal.common.load_error") }}</p>
            <button
              type="button"
              class="rounded-full bg-primary-deep px-6 py-2.5 font-bold text-white transition hover:opacity-90"
              @click="emit('retry')"
            >
              {{ t("legal.common.retry") }}
            </button>
          </div>

          <!-- Empty fallback (request succeeded, no content yet) -->
          <div v-else-if="!cleanDescription" class="py-6">
            <p class="text-lg text-fg-muted">{{ t("legal.common.empty") }}</p>
          </div>

          <!-- Rich text from the API (sanitized) -->
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div v-else class="legal-prose" v-html="safeHtml" />
        </div>

        <!-- Sidebar (RTL: end / left) -->
        <div class="w-full shrink-0 lg:w-[300px]">
          <LegalSidebar :active="active" class="lg:sticky lg:top-24" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import DOMPurify from "isomorphic-dompurify";

const props = defineProps<{
  /** Rich-text body HTML from the API. */
  description?: string | null;
  pending?: boolean;
  hasError?: boolean;
  /** Current page key for the sidebar highlight (e.g. "terms"). */
  active?: string;
}>();

const emit = defineEmits<{ retry: [] }>();

const { t } = useI18n();

// CMS rich text often arrives as a Google-Docs paste with layout-breaking inline
// styles. Strip the cosmetic declarations (so our prose CSS governs spacing/RTL)
// while keeping meaningful color/size/weight/alignment.
const cleanDescription = computed(() => {
  const html = props.description;
  if (!html) return "";
  const safe = DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
  return safe
    .replace(/(<\/?)h1(\b)/gi, "$1h2$2")
    .replace(
      /font-family\s*:\s*(&quot;[^&]*&quot;|"[^"]*"|'[^']*'|[^;"]*)\s*;?/gi,
      ""
    )
    .replace(/(?:margin|padding)(?:-(?:top|bottom|left|right))?\s*:[^;"]*;?/gi, "")
    .replace(/(?:line-height|vertical-align|background(?:-color)?|font-style)\s*:[^;"]*;?/gi, "")
    .replace(/(?:white-space|font-variant)[\w-]*\s*:[^;"]*;?/gi, "")
    .replace(/text-decoration\s*:\s*none\s*;?/gi, "")
    .replace(/;\s*;+/g, ";")
    .replace(/style="\s*;?\s*"/gi, "")
    .replace(/\s(?:class|lang|align)="[^"]*"/gi, "");
});

// Final render-time allowlist pass.
const safeHtml = computed(() =>
  cleanDescription.value
    ? DOMPurify.sanitize(cleanDescription.value, {
        ALLOWED_TAGS: ["span", "p", "h1", "h2", "h3", "h4", "ul", "ol", "li", "strong", "b", "a", "img"],
        ALLOWED_ATTR: ["style", "href", "src", "alt", "title"],
      })
    : ""
);
</script>

<style scoped lang="postcss">
/* Prose styling for the API rich text. Uses theme tokens so it adapts to dark
   mode. Top-level headings are auto-numbered ("1. ", "2. ") inline in brand teal. */
.legal-prose {
  counter-reset: section;
  color: rgb(var(--c-fg-muted));
}

.legal-prose :deep(> *:first-child) {
  margin-top: 0;
}

.legal-prose :deep(h1),
.legal-prose :deep(h2) {
  font-weight: 700;
  font-size: 1.375rem;
  line-height: 1.4;
  color: rgb(var(--c-brand-deep));
  margin: 28px 0 12px;
}

.legal-prose :deep(h1)::before,
.legal-prose :deep(h2)::before {
  counter-increment: section;
  content: counter(section) ". ";
  font-weight: 700;
  color: rgb(var(--c-brand-deep));
}

.legal-prose :deep(h3),
.legal-prose :deep(h4) {
  font-weight: 700;
  font-size: 1.125rem;
  line-height: 1.6;
  color: rgb(var(--c-fg));
  margin: 20px 0 8px;
}

.legal-prose :deep(p) {
  font-size: 1.0625rem;
  line-height: 1.9;
  color: rgb(var(--c-fg-muted));
  margin: 0 0 16px;
}

.legal-prose :deep(ul),
.legal-prose :deep(ol) {
  list-style: none;
  margin: 0 0 18px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.legal-prose :deep(li) {
  position: relative;
  padding-inline-start: 22px;
  font-size: 1rem;
  line-height: 1.75;
  color: rgb(var(--c-fg-muted));
}

.legal-prose :deep(li)::before {
  content: "";
  position: absolute;
  inset-inline-start: 0;
  top: 11px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgb(var(--c-brand));
}

.legal-prose :deep(strong),
.legal-prose :deep(b) {
  font-weight: 700;
  color: rgb(var(--c-fg));
}

.legal-prose :deep(a) {
  color: rgb(var(--c-brand-deep));
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  word-break: break-word;
}

.legal-prose :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 8px;
  margin: 16px 0;
}

@media (min-width: 768px) {
  .legal-prose :deep(h1),
  .legal-prose :deep(h2) {
    font-size: 1.625rem;
  }
  .legal-prose :deep(p) {
    font-size: 1.125rem;
  }
}
</style>
