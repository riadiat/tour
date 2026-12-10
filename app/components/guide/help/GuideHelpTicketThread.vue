<template>
  <AppDialog :open="!!ticketId" :title="ticket?.subject || t('guide.help.thread.title')" @close="emit('close')">
    <div class="flex flex-col gap-4">
      <div v-if="loading" class="flex flex-col gap-3" aria-busy="true" :aria-label="t('guide.loading')">
        <div v-for="i in 3" :key="i" class="h-16 animate-pulse rounded-xl bg-surface-muted" />
      </div>

      <div v-else-if="loadError" class="flex flex-col items-center gap-3 py-6 text-center" role="alert">
        <p class="text-sm text-fg-muted">{{ t("guide.help.thread.load_error") }}</p>
        <CompanyButton variant="outline" @click="load">{{ t("legal.common.retry") }}</CompanyButton>
      </div>

      <template v-else-if="ticket">
        <div class="flex items-center justify-between gap-3">
          <CompanyStatusBadge :label="ticket.statusLabel" :tone="ticketTone(ticket.status)" />
          <span v-if="ticket.date" class="text-xs text-fg-muted">{{ ticket.date }}</span>
        </div>

        <!-- Own messages on the start edge, the support team's on the end. -->
        <ol class="flex max-h-[45vh] flex-col gap-3 overflow-y-auto">
          <li
            v-for="m in ticket.messages"
            :key="m.id"
            class="flex max-w-[85%] flex-col gap-1 rounded-xl px-3.5 py-2.5"
            :class="m.staff ? 'self-end bg-primary/10' : 'self-start bg-surface-muted'"
          >
            <span class="text-xs font-semibold text-fg-muted">
              {{ m.staff ? m.author || t("guide.help.thread.support") : t("guide.help.thread.you") }}
              <template v-if="m.date"> · {{ m.date }}</template>
            </span>
            <p v-if="m.body" class="whitespace-pre-line text-sm text-fg" dir="auto">{{ m.body }}</p>
            <ul v-if="m.attachments.length" class="flex flex-wrap gap-2">
              <li v-for="f in m.attachments" :key="f.url">
                <a :href="f.url" target="_blank" rel="noopener" class="text-xs font-semibold text-primary-deep underline" dir="auto">{{ f.name }}</a>
              </li>
            </ul>
          </li>
          <li v-if="!ticket.messages.length" class="text-sm text-fg-muted">{{ t("guide.help.thread.empty") }}</li>
        </ol>

        <form
          v-if="ticket.status !== 'closed'"
          class="flex flex-col gap-3 border-t border-border pt-4"
          novalidate
          @submit.prevent="onReply"
        >
          <label :for="replyId" class="text-sm font-bold text-fg">{{ t("guide.help.thread.reply") }}</label>
          <textarea
            :id="replyId"
            v-model="reply"
            rows="3"
            maxlength="5000"
            dir="auto"
            class="w-full rounded-tile border border-border bg-surface px-3.5 py-2.5 text-sm text-fg outline-none transition focus:border-primary focus:shadow-focus-teal"
          />
          <GuideHelpFiles v-model="files" :max="MAX_TICKET_FILES" :disabled="sending" />
          <p v-if="replyError" class="text-sm text-danger-deep" role="alert">{{ replyError }}</p>
          <CompanyButton type="submit" class="self-start" :disabled="sending || reply.trim().length < 3">
            {{ sending ? t("guide.help.ticket.sending") : t("guide.help.thread.send") }}
          </CompanyButton>
        </form>
        <p v-else class="text-meta text-fg-muted">{{ t("guide.help.thread.closed") }}</p>
      </template>
    </div>
  </AppDialog>
</template>

<script setup lang="ts">
import { MAX_TICKET_FILES, ticketTone, type TicketDetail } from "~/composables/useHelpCenter";

const props = defineProps<{
  /** Open ticket id, or null when closed. */
  ticketId: string | null;
  load: (id: string) => Promise<TicketDetail | null>;
  send: (id: string, body: string, files: File[]) => Promise<void>;
}>();
const emit = defineEmits<{ close: [] }>();

const { t } = useI18n();
const replyId = useId();

const ticket = ref<TicketDetail | null>(null);
const loading = ref(false);
const loadError = ref(false);
const reply = ref("");
const files = ref<File[]>([]);
const sending = ref(false);
const replyError = ref("");

async function load() {
  const id = props.ticketId;
  if (!id) return;
  loading.value = true;
  loadError.value = false;
  try {
    ticket.value = await props.load(id);
    if (!ticket.value) loadError.value = true;
  } catch {
    loadError.value = true;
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
    replyError.value = "";
    if (id) load();
  },
  { immediate: true }
);

async function onReply() {
  const id = props.ticketId;
  const body = reply.value.trim();
  if (!id || body.length < 3 || sending.value) return;
  sending.value = true;
  replyError.value = "";
  try {
    await props.send(id, body, files.value);
    reply.value = "";
    files.value = [];
    await load();
  } catch (e) {
    const { message, fields } = parseAuthError(e);
    replyError.value = Object.values(fields)[0] || message || t("guide.help.thread.reply_error");
  } finally {
    sending.value = false;
  }
}
</script>
