<template>
  <AppDialog :open="!!ticketId" :title="ticket?.subject || t('support.thread.title')" @close="emit('close')">
    <div class="flex flex-col gap-4">
      <div v-if="loading && !ticket" class="flex flex-col gap-3" aria-busy="true" :aria-label="t('guide.loading')">
        <div v-for="i in 3" :key="i" class="h-16 animate-pulse rounded-xl bg-surface-muted" />
      </div>

      <div v-else-if="loadError" class="flex flex-col items-center gap-3 py-6 text-center" role="alert">
        <p class="text-sm text-fg-muted">{{ t(loadError === 404 ? "support.thread.not_found" : "support.thread.load_error") }}</p>
        <CompanyButton v-if="loadError !== 404" variant="outline" @click="load">{{ t("legal.common.retry") }}</CompanyButton>
      </div>

      <template v-else-if="ticket">
        <!-- Number + status on the start edge, opened date on the end. -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <span class="flex items-center gap-2">
            <span class="text-xs font-semibold text-fg-muted" dir="ltr">{{ ticket.number }}</span>
            <CompanyStatusBadge :label="ticket.statusLabel" :tone="ticketTone(ticket.status)" />
          </span>
          <span v-if="ticket.createdAt" class="text-xs text-fg-muted">{{ ticket.createdAt }}</span>
        </div>

        <dl class="flex flex-col gap-1 text-xs text-fg-muted">
          <div v-if="ticket.category" class="flex gap-1.5">
            <dt class="font-semibold">{{ t("support.thread.category") }}:</dt>
            <dd>{{ [ticket.category, ticket.issueType].filter(Boolean).join(" · ") }}</dd>
          </div>
          <div v-if="ticket.related" class="flex gap-1.5">
            <dt class="font-semibold">{{ t("support.thread.related") }}:</dt>
            <dd>
              <NuxtLink v-if="relatedTo" :to="relatedTo" class="font-semibold text-primary-deep underline" dir="auto" @click="emit('close')">
                {{ ticket.related.label }}
              </NuxtLink>
              <span v-else dir="auto">{{ ticket.related.label }}</span>
            </dd>
          </div>
        </dl>

        <!-- Own messages on the start edge, the support team's on the end. -->
        <ol ref="listRef" class="flex max-h-[45vh] flex-col gap-3 overflow-y-auto">
          <li
            v-for="m in ticket.messages"
            :key="m.id"
            class="flex max-w-[85%] flex-col gap-1 rounded-xl px-3.5 py-2.5"
            :class="m.staff ? 'self-end bg-primary/10' : 'self-start bg-surface-muted'"
          >
            <span class="text-xs font-semibold text-fg-muted">
              {{ m.staff ? m.author || t("support.thread.support") : t("support.thread.you") }}
              <template v-if="m.date"> · {{ m.date }}</template>
            </span>
            <p v-if="m.body" class="whitespace-pre-line text-sm text-fg" dir="auto">{{ m.body }}</p>
            <ul v-if="m.attachments.length" class="flex flex-wrap gap-2">
              <li v-for="f in m.attachments" :key="f.id">
                <a
                  :href="f.url"
                  target="_blank"
                  rel="noopener"
                  class="inline-flex items-center gap-1 text-xs font-semibold text-primary-deep underline"
                  @click="onAttachment($event)"
                >
                  <AppIcon :path="mdiPaperclip" :size="14" />
                  <span dir="auto">{{ f.name }}</span>
                  <span v-if="f.sizeKb" class="font-normal text-fg-muted" dir="ltr">({{ fileSize(f.sizeKb) }})</span>
                </a>
              </li>
            </ul>
          </li>
          <li v-if="!ticket.messages.length" class="text-sm text-fg-muted">{{ t("support.thread.empty") }}</li>
        </ol>

        <p v-if="notice" class="rounded-tile bg-info/10 px-3 py-2 text-meta text-info-deep" role="status">{{ notice }}</p>

        <!-- Reply -->
        <form v-if="ticket.canReply" class="flex flex-col gap-3 border-t border-border pt-4" novalidate @submit.prevent="onReply">
          <label :for="replyId" class="text-sm font-bold text-fg">{{ t("support.thread.reply") }}</label>
          <textarea
            :id="replyId"
            v-model="reply"
            rows="3"
            :maxlength="TICKET_MESSAGE.max"
            dir="auto"
            class="w-full rounded-tile border border-border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:shadow-focus-teal"
          />
          <SupportFiles v-model="files" :disabled="!!busy" />
          <p v-if="replyError" class="text-sm text-danger-deep" role="alert">{{ replyError }}</p>
          <div class="flex flex-wrap items-center gap-2">
            <CompanyButton type="submit" :disabled="!!busy || (!reply.trim() && !files.length)">
              {{ busy === "reply" ? t("support.sending") : t("support.thread.send") }}
            </CompanyButton>
            <CompanyButton v-if="ticket.canClose" variant="outline" :disabled="!!busy" @click="onClose">
              {{ busy === "close" ? t("support.sending") : t("support.thread.close_ticket") }}
            </CompanyButton>
          </div>
        </form>
        <div v-else-if="ticket.canClose" class="border-t border-border pt-4">
          <CompanyButton variant="outline" :disabled="!!busy" @click="onClose">
            {{ busy === "close" ? t("support.sending") : t("support.thread.close_ticket") }}
          </CompanyButton>
        </div>

        <!-- Closed: reopen within 7 days, otherwise a new ticket. -->
        <div v-if="ticket.status === 'closed'" class="flex flex-col gap-3 border-t border-border pt-4">
          <p class="text-meta text-fg-muted">
            {{ ticket.closedAt ? t("support.thread.closed_on", { date: ticket.closedAt }) : t("support.thread.closed") }}
            {{ ticket.canReopen ? t("support.thread.reopen_hint") : t("support.thread.new_hint") }}
          </p>
          <p v-if="actionError" class="text-sm text-danger-deep" role="alert">{{ actionError }}</p>
          <div class="flex flex-wrap gap-2">
            <CompanyButton v-if="ticket.canReopen" variant="outline" :disabled="!!busy" @click="onReopen">
              {{ busy === "reopen" ? t("support.sending") : t("support.thread.reopen") }}
            </CompanyButton>
            <CompanyButton v-else variant="outline" :icon="mdiPlus" @click="emit('new-ticket')">
              {{ t("support.tickets.new") }}
            </CompanyButton>
          </div>
        </div>
        <p v-else-if="actionError" class="text-sm text-danger-deep" role="alert">{{ actionError }}</p>

        <!-- Rating: once, after closing. -->
        <div v-if="ticket.rating" class="flex flex-col gap-1 rounded-tile bg-surface-muted px-3.5 py-2.5">
          <span class="text-xs font-semibold text-fg-muted">{{ t("support.rating.yours") }}</span>
          <span class="flex text-accent" :aria-label="t('support.rating.score', { n: ticket.rating.score })" role="img">
            <AppIcon v-for="i in 5" :key="i" :path="i <= ticket.rating.score ? mdiStar : mdiStarOutline" :size="18" />
          </span>
          <p v-if="ticket.rating.comment" class="text-sm text-fg" dir="auto">{{ ticket.rating.comment }}</p>
        </div>
        <form v-else-if="ticket.canRate" class="flex flex-col gap-3 rounded-tile border border-border p-3.5" novalidate @submit.prevent="onRate">
          <fieldset class="flex flex-col gap-2">
            <legend class="mb-1 text-sm font-bold text-fg">{{ t("support.rating.title") }}</legend>
            <div class="flex gap-1" role="radiogroup" :aria-label="t('support.rating.title')">
              <button
                v-for="i in 5"
                :key="i"
                type="button"
                role="radio"
                :aria-checked="score === i"
                :aria-label="t('support.rating.score', { n: i })"
                class="rounded text-accent transition hover:scale-110 focus-visible:outline-none focus-visible:shadow-focus-teal"
                @click="score = i"
              >
                <AppIcon :path="i <= score ? mdiStar : mdiStarOutline" :size="26" />
              </button>
            </div>
          </fieldset>
          <label class="flex flex-col gap-1.5">
            <span class="text-sm font-medium text-fg">{{ t("support.rating.comment") }}</span>
            <textarea
              v-model="comment"
              rows="2"
              maxlength="1000"
              dir="auto"
              class="w-full rounded-tile border border-border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:shadow-focus-teal"
            />
          </label>
          <p v-if="rateError" class="text-sm text-danger-deep" role="alert">{{ rateError }}</p>
          <CompanyButton type="submit" class="self-start" :disabled="!!busy || !score">
            {{ busy === "rate" ? t("support.sending") : t("support.rating.send") }}
          </CompanyButton>
        </form>
      </template>
    </div>
  </AppDialog>
</template>

<script setup lang="ts">
import { mdiPaperclip, mdiPlus, mdiStar, mdiStarOutline } from "@mdi/js";
import {
  ATTACHMENT_TTL_MS,
  TICKET_MESSAGE,
  relatedItemPath,
  supportError,
  ticketTone,
  useRetryMessage,
  type SupportArea,
  type TicketDetail,
} from "~/composables/useSupport";

const props = defineProps<{
  /** Open ticket id, or null when closed. */
  ticketId: string | null;
  area: SupportArea;
  load: (id: string) => Promise<TicketDetail | null>;
  reply: (id: string, message: string, files: File[]) => Promise<void>;
  close: (id: string) => Promise<void>;
  reopen: (id: string) => Promise<void>;
  rate: (id: string, score: number, comment: string) => Promise<void>;
}>();
const emit = defineEmits<{ close: []; "new-ticket": [] }>();

const { t, locale } = useI18n();
const localePath = useLocalePath();
const retryMessage = useRetryMessage();
const replyId = useId();

const ticket = ref<TicketDetail | null>(null);
const loading = ref(false);
/** HTTP status (404 = not yours / gone) or true for any other failure. */
const loadError = ref<number | boolean>(false);
const reply = ref("");
const files = ref<File[]>([]);
const busy = ref<"" | "reply" | "close" | "reopen" | "rate">("");
const replyError = ref("");
const actionError = ref("");
const rateError = ref("");
const notice = ref("");
const score = ref(0);
const comment = ref("");
const listRef = ref<HTMLElement | null>(null);

const relatedTo = computed(() => {
  const r = ticket.value?.related;
  const p = r ? relatedItemPath(props.area, r) : null;
  return p ? localePath(p) : null;
});

const fileSize = (kb: number) =>
  kb >= 1024
    ? `${new Intl.NumberFormat(locale.value === "ar" ? "ar-SA-u-nu-latn" : "en", { maximumFractionDigits: 1 }).format(kb / 1024)} MB`
    : `${Math.round(kb)} KB`;

async function load() {
  const id = props.ticketId;
  if (!id) return;
  loading.value = true;
  loadError.value = false;
  try {
    const d = await props.load(id);
    if (props.ticketId !== id) return;
    ticket.value = d;
    if (!d) loadError.value = true;
    await nextTick();
    listRef.value?.scrollTo({ top: listRef.value.scrollHeight });
  } catch (e) {
    if (props.ticketId === id) loadError.value = supportError(e).status === 404 ? 404 : true;
  } finally {
    loading.value = false;
  }
}

watch(
  () => props.ticketId,
  (id) => {
    ticket.value = null;
    reply.value = "";
    files.value = [];
    replyError.value = actionError.value = rateError.value = notice.value = "";
    score.value = 0;
    comment.value = "";
    if (id) load();
  },
  { immediate: true }
);

/** Attachment links are signed for 30 minutes: past that, fetch fresh ones first. */
async function onAttachment(e: MouseEvent) {
  if (!ticket.value || Date.now() - ticket.value.loadedAt < ATTACHMENT_TTL_MS) return;
  e.preventDefault();
  await load();
  notice.value = t("support.thread.links_refreshed");
}

/** Shared failure handling: 429 waits, 409 reloads the ticket (its state moved on). */
async function failed(e: unknown, fallback: string): Promise<string> {
  const err = supportError(e);
  if (err.retryAfter) return retryMessage(err.retryAfter);
  if (err.status === 409) {
    await load();
    const reasons: Record<string, string> = {
      ticket_closed: t("support.errors.ticket_closed"),
      reopen_window_passed: t("support.errors.reopen_window_passed"),
      ticket_not_closed: t("support.errors.ticket_not_closed"),
      already_rated: t("support.errors.already_rated"),
    };
    return (err.reason && reasons[err.reason]) || err.message || fallback;
  }
  return Object.values(err.fields)[0] || err.message || fallback;
}

async function onReply() {
  const id = props.ticketId;
  const body = reply.value.trim();
  if (!id || (!body && !files.value.length) || busy.value) return;
  busy.value = "reply";
  replyError.value = notice.value = "";
  try {
    await props.reply(id, body, files.value);
    reply.value = "";
    files.value = [];
    await load();
  } catch (e) {
    const msg = await failed(e, t("support.thread.reply_error"));
    // A closed ticket shows its reopen block; say why there.
    if (ticket.value?.status === "closed") actionError.value = msg;
    else replyError.value = msg;
  } finally {
    busy.value = "";
  }
}

async function run(kind: "close" | "reopen", action: (id: string) => Promise<void>) {
  const id = props.ticketId;
  if (!id || busy.value) return;
  busy.value = kind;
  actionError.value = notice.value = "";
  try {
    await action(id);
    await load();
  } catch (e) {
    actionError.value = await failed(e, t("support.errors.generic"));
  } finally {
    busy.value = "";
  }
}

const onClose = () => run("close", props.close);
const onReopen = () => run("reopen", props.reopen);

async function onRate() {
  const id = props.ticketId;
  if (!id || !score.value || busy.value) return;
  busy.value = "rate";
  rateError.value = actionError.value = "";
  try {
    await props.rate(id, score.value, comment.value);
    await load();
  } catch (e) {
    rateError.value = await failed(e, t("support.errors.generic"));
  } finally {
    busy.value = "";
  }
}
</script>
