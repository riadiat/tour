<template>
  <div class="flex min-h-dvh flex-col items-center bg-ink-wash px-5 py-10">
    <img src="/brand/logo.svg" :alt="t('brand')" class="h-12 w-auto" width="301" height="156" />

    <div class="mt-8 w-full max-w-[560px]">
      <!-- Success header -->
      <div class="flex flex-col items-center gap-3 text-center">
        <span class="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <span class="flex h-14 w-14 items-center justify-center rounded-full bg-primary-fill text-white">
            <AppIcon :path="mdiCheck" :size="34" />
          </span>
        </span>
        <AuthRoleBadge :label="t(`auth.${variant}.badge`)" :tone="variant" />
        <h1 class="text-2xl font-bold text-ink">{{ r("title") }}</h1>
        <p class="max-w-[440px] text-sm leading-6 text-ink-muted">{{ r("body") }}</p>
      </div>

      <!-- Application status timeline -->
      <section class="mt-6 rounded-2xl border border-ink-divider bg-white p-5">
        <div class="mb-4 flex items-center justify-between">
          <span class="text-ui font-bold text-ink">{{ r("status") }}</span>
          <span class="flex items-center gap-2">
            <span v-if="statusLabel" class="text-xs font-semibold text-ink-body">{{ statusLabel }}</span>
            <span class="rounded-md bg-ink-wash px-2 py-1 text-xs font-semibold text-ink-body" dir="ltr">
              {{ reference || r("ref") }}
            </span>
          </span>
        </div>

        <!-- Rejected: why, and the way back into the wizard. -->
        <div v-if="rejectionReason || editTo" class="mb-4 flex flex-col items-start gap-2 rounded-xl bg-danger/5 p-3">
          <p v-if="rejectionReason" class="text-sm text-danger-deep">{{ t("profile.company_reg.reason", { reason: rejectionReason }) }}</p>
          <NuxtLink v-if="editTo" :to="editTo" class="text-sm font-bold text-primary-deep underline">
            {{ t("profile.company_reg.edit") }}
          </NuxtLink>
        </div>

        <ol class="flex flex-col">
          <li v-for="(state, i) in timelineStates" :key="i" class="flex gap-3">
            <div class="flex flex-col items-center">
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2"
                :class="state === 'done'
                  ? 'border-primary-fill bg-primary-fill text-white'
                  : state === 'rejected'
                    ? 'border-danger bg-danger text-white'
                    : state === 'active'
                    ? 'border-primary bg-white text-primary-deep ring-4 ring-primary/15'
                    : 'border-ink-divider bg-white text-ink-muted'"
              >
                <AppIcon v-if="state === 'done'" :path="mdiCheck" :size="15" />
                <AppIcon v-else-if="state === 'rejected'" :path="mdiClose" :size="15" />
                <span v-else class="h-2 w-2 rounded-full" :class="state === 'active' ? 'bg-primary' : 'bg-ink-line'" />
              </span>
              <span
                v-if="i < 2"
                class="my-1 w-0.5 flex-1 rounded-full"
                :class="state === 'done' ? 'bg-primary' : 'bg-ink-divider'"
              />
            </div>
            <div class="pb-5">
              <p class="text-sm font-bold text-ink">{{ t(`auth.${variant}.review.timeline.${i}.title`) }}</p>
              <p class="mt-0.5 text-xs text-ink-muted">{{ t(`auth.${variant}.review.timeline.${i}.sub`) }}</p>
            </div>
          </li>
        </ol>
      </section>

      <!-- While you wait -->
      <section class="mt-4 rounded-2xl bg-primary/10 p-5">
        <p class="text-sm font-bold text-primary-darkest">{{ r("wait_title") }}</p>
        <p class="mt-1 text-xs font-semibold text-primary-deep">{{ r("wait_lead") }}</p>
        <ul class="mt-3 flex flex-col gap-2">
          <li v-for="(w, i) in waitItems" :key="i" class="text-sm text-primary-darkest">{{ w }}</li>
        </ul>
      </section>

      <!-- Actions -->
      <div class="mt-6 flex flex-col items-center gap-3">
        <NuxtLink
          :to="localePath('/profile')"
          class="w-full rounded-xl bg-primary-fill py-3.5 text-center text-base font-bold text-white transition hover:bg-primary-fill-hover"
        >
          {{ r("cta") }}
        </NuxtLink>
        <NuxtLink :to="localePath('/')" class="text-meta font-semibold text-ink-muted hover:text-ink">
          {{ r("back_home") }}
        </NuxtLink>
      </div>

      <p class="mt-8 text-center text-xs text-ink-muted" dir="ltr">©Riadiat {{ year }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck, mdiClose } from "@mdi/js";
import type { RegistrationTimelineRow } from "~/types";

const props = defineProps<{
  variant: "guide" | "company";
  reference?: string;
  /** The application's real timeline (GET …-registration); else the usual "step 2 in review". */
  timeline?: RegistrationTimelineRow[];
  statusLabel?: string;
  rejectionReason?: string | null;
  /** Link back into the wizard for a rejected application. */
  editTo?: string;
}>();

const { t, tm, rt } = useI18n();
const localePath = useLocalePath();
const year = new Date().getFullYear();

const r = (key: string) => t(`auth.${props.variant}.review.${key}`);
type Dot = "done" | "active" | "rejected" | "pending";
const DOTS: Record<RegistrationTimelineRow["state"], Dot> = { done: "done", current: "active", rejected: "rejected", upcoming: "pending" };
const timelineStates = computed<Dot[]>(() =>
  props.timeline?.length === 3 ? props.timeline.map((row) => DOTS[row.state] ?? "pending") : ["done", "active", "pending"]
);
const waitItems = computed(() =>
  (tm(`auth.${props.variant}.review.wait`) as unknown[]).map((m) => rt(m as never))
);
</script>
