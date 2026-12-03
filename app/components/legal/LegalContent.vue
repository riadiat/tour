<template>
  <div class="bg-surface">
    <div class="mx-auto flex max-w-container flex-col gap-7 px-4 pb-24 pt-10 md:px-8 lg:px-12">
      <!-- Last-updated badge -->
      <span
        v-if="formattedDate"
        class="self-start rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-[0.8125rem] font-semibold text-primary-deep"
      >
        {{ t("legal.common.last_updated") }} · {{ formattedDate }}
      </span>

      <!-- Intro card -->
      <article
        v-if="introTitle || introText"
        class="rounded-card border border-border bg-surface p-6 shadow-card md:p-10"
      >
        <h2 v-if="introTitle" class="mb-4 text-2xl font-bold text-fg md:text-3xl">
          {{ introTitle }}
        </h2>
        <p v-if="introText" class="text-lg leading-8 text-fg-muted">{{ introText }}</p>
      </article>

      <!-- Body card -->
      <article class="rounded-card border border-border bg-surface p-6 shadow-card md:p-10">
        <!-- Loading skeleton -->
        <div v-if="pending" class="flex flex-col gap-3.5" aria-hidden="true">
          <span class="h-8 w-[55%] animate-pulse rounded-lg bg-surface-muted" />
          <span class="h-4 w-[92%] animate-pulse rounded bg-surface-muted" />
          <span class="h-4 w-[80%] animate-pulse rounded bg-surface-muted" />
          <span class="h-4 w-[88%] animate-pulse rounded bg-surface-muted" />
          <span class="mt-4 h-4 w-[60%] animate-pulse rounded bg-surface-muted" />
          <span class="h-4 w-[84%] animate-pulse rounded bg-surface-muted" />
        </div>

        <!-- Empty / error fallback -->
        <div
          v-else-if="hasError || !cleanDescription"
          class="flex flex-col items-center gap-4 py-6 text-center"
          role="alert"
        >
          <p class="text-lg text-fg-muted">{{ t("legal.common.load_error") }}</p>
          <button
            v-if="hasError"
            type="button"
            class="rounded-full bg-primary-deep px-6 py-2.5 font-bold text-white transition hover:opacity-90"
            @click="emit('retry')"
          >
            {{ t("legal.common.retry") }}
          </button>
        </div>

        <!-- Rich text from the API (sanitized) -->
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div v-else class="legal-prose" v-html="safeHtml" />
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import DOMPurify from "isomorphic-dompurify";

const props = defineProps<{
  /** Static welcome-card heading. */
  introTitle?: string;
  /** Static welcome-card paragraph. */
  introText?: string;
  /** Rich-text body HTML from the API. */
  description?: string | null;
  /** ISO timestamp for the "last updated" badge. */
  updatedAt?: string | null;
  pending?: boolean;
  hasError?: boolean;
}>();

const emit = defineEmits<{ retry: [] }>();

const { t, locale } = useI18n();

const formattedDate = computed(() => {
  if (!props.updatedAt) return "";
  try {
    return new Intl.DateTimeFormat(locale.value === "ar" ? "ar-EG" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(props.updatedAt));
  } catch {
    return "";
  }
});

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
   mode. Top-level headings get an auto-numbered teal badge. */
.legal-prose {
  counter-reset: section;
  color: rgb(var(--c-fg-muted));
}

.legal-prose :deep(> *:first-child) {
  margin-top: 0;
}

.legal-prose :deep(h1),
.legal-prose :deep(h2) {
  display: flex;
  align-items: center;
  gap: 14px;
  font-weight: 600;
  font-size: 1.5rem;
  line-height: 1.5;
  color: rgb(var(--c-fg));
  margin: 32px 0 16px;
}

.legal-prose :deep(h1)::before,
.legal-prose :deep(h2)::before {
  counter-increment: section;
  content: counter(section);
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: rgb(var(--c-brand) / 0.12);
  color: rgb(var(--c-brand-deep));
  font-weight: 700;
  font-size: 1.125rem;
}

.legal-prose :deep(h3),
.legal-prose :deep(h4) {
  font-weight: 700;
  font-size: 1.1875rem;
  line-height: 1.6;
  color: rgb(var(--c-fg));
  margin: 24px 0 10px;
}

.legal-prose :deep(p) {
  font-size: 1.125rem;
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
  gap: 14px;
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

@media (max-width: 599px) {
  .legal-prose :deep(h1),
  .legal-prose :deep(h2) {
    font-size: 1.1875rem;
    gap: 10px;
  }
  .legal-prose :deep(h1)::before,
  .legal-prose :deep(h2)::before {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    font-size: 1rem;
  }
  .legal-prose :deep(p) {
    font-size: 1rem;
  }
}
</style>
