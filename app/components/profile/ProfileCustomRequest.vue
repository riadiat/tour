<template>
  <!-- Empty state (never demo offers). -->
  <section
    v-if="!request"
    class="flex flex-wrap items-center justify-between gap-4 rounded-panel border border-border bg-surface p-5 sm:p-6"
  >
    <p class="text-sm text-fg-muted">{{ emptyText || t("profile.requests_empty") }}</p>
    <NuxtLink
      :to="localePath('/request')"
      class="shrink-0 rounded-xl border border-primary-fill px-5 py-2.5 text-sm font-bold text-primary-deep transition hover:bg-primary-fill/10"
    >
      {{ t("profile.requests_new") }}
    </NuxtLink>
  </section>

  <section
    v-else
    class="flex flex-col gap-3 rounded-panel border p-5 sm:p-6"
    :class="request.state === 'ended' ? 'border-border bg-surface' : 'border-accent/20 bg-accent/5'"
  >
    <div class="text-start">
      <div class="flex flex-wrap items-center gap-2">
        <h2 class="text-lg font-bold text-primary-darkest">{{ request.title }}</h2>
        <span
          class="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
          :class="BADGE[request.state]"
        >
          {{ request.countdown }}
        </span>
      </div>
      <p v-if="request.reference" class="mt-1 text-xs text-fg-muted">
        {{ t("profile.request_reference") }} <bdi dir="ltr">{{ request.reference }}</bdi>
      </p>
      <p v-if="facts" class="mt-1 text-sm text-fg">{{ facts }}</p>
      <p v-if="request.meta" class="mt-1 text-sm text-fg-muted">{{ request.meta }}</p>
    </div>

    <!-- Accepted: what happens next. -->
    <p
      v-if="request.state === 'accepted'"
      class="rounded-xl bg-primary/10 px-4 py-3 text-sm font-semibold text-primary-deep"
      role="status"
    >
      {{ t("profile.offer_accepted_note") }}
      <!-- The custom trip the accepted offer created. -->
      <NuxtLink
        v-if="request.booking"
        :to="{ query: { section: 'trips' } }"
        class="ms-1 underline"
      >
        {{ t("cycle.open_booking", { code: request.booking.code }) }}<template v-if="request.booking.label"> · {{ request.booking.label }}</template>
      </NuxtLink>
    </p>
    <p v-if="error" class="text-sm font-semibold text-danger-deep" role="alert">{{ error }}</p>

    <div v-if="offers.length" class="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <article
        v-for="(offer, i) in offers"
        :key="offer.id || i"
        class="flex flex-col gap-3 rounded-[14px] border bg-surface p-4 text-start"
        :class="[offer.accepted ? 'border-primary' : 'border-border', offer.inactive ? 'opacity-60' : '']"
      >
        <!-- Provider -->
        <div class="flex items-center gap-3">
          <NuxtImg
            v-if="offer.photo"
            :src="offer.photo"
            format="webp"
            :alt="offer.name"
            width="44"
            height="44"
            class="size-11 shrink-0 rounded-full object-cover"
            loading="lazy"
          />
          <div class="min-w-0">
            <component
              :is="offer.profileTo ? NuxtLink : 'p'"
              :to="offer.profileTo ? localePath(offer.profileTo) : undefined"
              class="text-sm font-bold text-fg"
              :class="offer.profileTo ? 'hover:text-primary-deep hover:underline' : ''"
            >
              {{ offer.name }}
            </component>
            <div class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-muted">
              <span v-if="offer.providerLabel">{{ offer.providerLabel }}</span>
              <span v-if="offer.licensed" class="rounded-md bg-success/10 px-1.5 py-0.5 font-semibold text-success-deep">
                {{ t("profile.offer.licensed") }}
              </span>
              <span v-if="offer.rating">{{ offer.rating }}</span>
            </div>
          </div>
        </div>

        <!-- Price: per person + group total -->
        <div class="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p class="text-xs text-fg-muted">
              {{ request.childrenIncluded ? t("profile.offer.per_person_children") : t("profile.offer.per_person") }}
            </p>
            <p class="text-base font-bold text-primary-deep">{{ offer.price }}</p>
          </div>
          <div v-if="offer.total" class="text-end">
            <p class="text-xs text-fg-muted">
              {{ request.people ? plural(t, "profile.offer.total_for", request.people) : t("profile.offer.total") }}
            </p>
            <p class="text-base font-bold text-fg">{{ offer.total }}</p>
          </div>
        </div>

        <dl class="flex flex-col gap-1 text-meta">
          <div v-if="offer.duration" class="flex gap-2">
            <dt class="text-fg-muted">{{ t("profile.offer.duration") }}:</dt>
            <dd class="text-fg">{{ offer.duration }}</dd>
          </div>
          <div v-if="offer.cancellation" class="text-fg">{{ offer.cancellation }}</div>
          <div v-if="offer.validUntil && !offer.accepted && !request.closed" class="flex gap-2">
            <dt class="text-fg-muted">{{ t("profile.offer.valid_until") }}:</dt>
            <dd class="text-fg">{{ offer.validUntil }}</dd>
          </div>
        </dl>

        <!-- Programme -->
        <div v-if="offer.program.length">
          <p class="mb-1 text-xs font-semibold text-fg-muted">{{ t("profile.offer.program") }}</p>
          <ol class="flex flex-col gap-1 text-meta">
            <li v-for="(stop, s) in offer.program" :key="s" class="flex gap-2">
              <span v-if="stop.time" class="shrink-0 font-semibold text-primary-deep" dir="ltr">{{ stop.time }}</span>
              <span class="text-fg">{{ stop.title }}</span>
            </li>
          </ol>
        </div>

        <p v-if="offer.included.length" class="text-meta text-fg">
          <span class="text-fg-muted">{{ t("profile.offer.included") }}:</span> {{ offer.included.join("، ") }}
        </p>
        <p v-if="offer.excluded.length" class="text-meta text-fg">
          <span class="text-fg-muted">{{ t("profile.offer.excluded") }}:</span> {{ offer.excluded.join("، ") }}
        </p>

        <span v-if="offer.accepted" class="text-meta font-semibold text-primary-deep">
          {{ t("profile.offer_accepted") }}
        </span>

        <!-- Two-step: "Accept offer" → what you're committing to + confirm / back. -->
        <template v-else-if="!request.closed && !offer.inactive && offer.canAccept && offer.id">
          <div v-if="confirming === offer.id" class="flex w-full flex-col gap-2 rounded-xl bg-accent/5 p-3">
            <p v-if="offer.total" class="text-sm font-bold text-fg">
              {{ plural(t, "profile.accept_total", request.people ?? 0, { total: offer.total }) }}
            </p>
            <p class="text-xs text-fg-muted">{{ t("profile.accept_confirm") }}</p>
            <div class="flex gap-2">
              <button
                type="button"
                class="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-meta font-bold text-white transition hover:bg-accent/90 disabled:opacity-60"
                :disabled="!!pending"
                :aria-busy="pending === offer.id || undefined"
                @click="confirmAccept(offer.id)"
              >
                <AppSpinner v-if="pending === offer.id" />
                {{ pending === offer.id ? t("profile.accepting_offer") : t("profile.accept_offer") }}
              </button>
              <button
                type="button"
                class="rounded-xl border border-border px-3 py-2 text-meta font-semibold text-fg-muted transition hover:border-accent/50 disabled:opacity-60"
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
            class="self-start rounded-xl border border-primary-fill px-4 py-2 text-meta font-bold text-primary-deep transition hover:bg-primary-fill/10 disabled:opacity-60"
            :disabled="!!pending"
            @click="startAccept(offer.id)"
          >
            {{ t("profile.accept_offer") }}
          </button>
        </template>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";
import type { CustomRequest, CustomRequestState } from "~/composables/useProfile";

const props = defineProps<{
  request: CustomRequest | null;
  /** Accepts an offer (`useProfile().acceptOffer`); throws on failure. */
  accept?: (code: string, offerId: string) => Promise<void>;
  /** Empty-state text (defaults to "no open requests"). */
  emptyText?: string;
}>();

const { t } = useI18n();
const localePath = useLocalePath();

const BADGE: Record<CustomRequestState, string> = {
  open: "bg-accent-fill text-white",
  accepted: "bg-primary-fill text-white",
  ended: "bg-surface-muted text-fg-muted",
};

/** Once accepted, the accepted offer leads; declined ones follow. */
const offers = computed(() => {
  const list = props.request?.offers ?? [];
  return props.request?.state === "accepted" ? [...list].sort((a, b) => Number(b.accepted) - Number(a.accepted)) : list;
});

/** "February 2027 · 3 adults · 1 child". */
const facts = computed(() => [props.request?.dates, props.request?.party].filter(Boolean).join(" · "));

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
