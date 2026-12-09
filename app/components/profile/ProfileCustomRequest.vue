<template>
  <!-- Empty state: no open custom request (never demo offers). -->
  <section
    v-if="!request"
    class="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-border bg-surface p-5 sm:p-6"
  >
    <p class="text-sm text-fg-muted">{{ t("profile.requests_empty") }}</p>
    <NuxtLink
      :to="localePath('/request')"
      class="shrink-0 rounded-xl border border-accent px-5 py-2.5 text-sm font-bold text-accent transition hover:bg-accent/5"
    >
      {{ t("profile.requests_new") }}
    </NuxtLink>
  </section>

  <section
    v-else
    class="flex flex-col gap-3 rounded-[20px] border border-accent/20 bg-accent/5 p-5 sm:p-6"
  >
    <!-- Request summary on the start (right); compare CTA on the end. -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="text-start">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-lg font-bold text-primary-darkest">
            {{ request.title }}
          </h2>
          <span
            class="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white"
          >
            {{ request.countdown }}
          </span>
        </div>
        <p v-if="request.meta" class="mt-1 text-sm text-fg-muted">{{ request.meta }}</p>
      </div>
    </div>

    <p v-if="request.closed" class="text-sm font-semibold text-primary-deep" role="status">
      {{ t("profile.offer_accepted_note") }}
    </p>
    <p v-if="error" class="text-sm font-semibold text-danger" role="alert">{{ error }}</p>

    <div v-if="request.offers.length" class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div
        v-for="(offer, i) in request.offers"
        :key="offer.id || i"
        class="flex flex-col items-start gap-1 rounded-[14px] border bg-surface p-4 text-start"
        :class="offer.accepted ? 'border-primary' : 'border-border'"
      >
        <p class="text-sm font-semibold text-fg">{{ offer.name }}</p>
        <div class="flex items-center gap-2.5">
          <span class="text-base font-bold text-primary-deep">{{ offer.price }}</span>
          <span v-if="offer.rating" class="text-[13px] text-fg-muted">{{ offer.rating }}</span>
        </div>

        <span v-if="offer.accepted" class="mt-2 text-[13px] font-semibold text-primary-deep">
          {{ t("profile.offer_accepted") }}
        </span>

        <!-- Two-step: "Accept offer" → confirm text + confirm / back. -->
        <template v-else-if="!request.closed && offer.id">
          <div v-if="confirming === offer.id" class="mt-2 flex w-full flex-col gap-2">
            <p class="text-xs text-fg-muted">{{ t("profile.accept_confirm") }}</p>
            <div class="flex gap-2">
              <button
                type="button"
                class="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-[13px] font-bold text-white transition hover:bg-accent/90 disabled:opacity-60"
                :disabled="!!pending"
                :aria-busy="pending === offer.id || undefined"
                @click="confirmAccept(offer.id)"
              >
                <AppSpinner v-if="pending === offer.id" />
                {{ pending === offer.id ? t("profile.accepting_offer") : t("profile.accept_offer") }}
              </button>
              <button
                type="button"
                class="rounded-xl border border-border px-3 py-2 text-[13px] font-semibold text-fg-muted transition hover:border-accent/50 disabled:opacity-60"
                :disabled="!!pending"
                @click="confirming = null"
              >
                {{ t("profile.accept_back") }}
              </button>
            </div>
          </div>
          <button
            v-else
            type="button"
            class="mt-2 rounded-xl border border-accent px-4 py-2 text-[13px] font-bold text-accent transition hover:bg-accent/5 disabled:opacity-60"
            :disabled="!!pending"
            @click="startAccept(offer.id)"
          >
            {{ t("profile.accept_offer") }}
          </button>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { CustomRequest } from "~/composables/useProfile";

const props = defineProps<{
  request: CustomRequest | null;
  /** Accepts an offer (`useProfile().acceptOffer`); throws on failure. */
  accept?: (code: string, offerId: string) => Promise<void>;
}>();

const { t } = useI18n();
const localePath = useLocalePath();

const confirming = ref<string | null>(null);
const pending = ref<string | null>(null);
const error = ref<string | null>(null);

function startAccept(offerId: string) {
  error.value = null;
  confirming.value = offerId;
}

async function confirmAccept(offerId: string) {
  if (!props.accept || !props.request?.code || pending.value) return;
  error.value = null;
  pending.value = offerId;
  try {
    await props.accept(props.request.code, offerId);
    confirming.value = null;
  } catch (e) {
    error.value = rateLimitMessage(e, t) ?? parseAuthError(e).message ?? t("profile.action_error");
  } finally {
    pending.value = null;
  }
}
</script>
