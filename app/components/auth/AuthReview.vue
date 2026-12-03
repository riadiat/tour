<template>
  <div class="flex min-h-screen flex-col items-center bg-[#f3f7ff] px-5 py-10">
    <img src="/brand/logo.svg" :alt="t('brand')" class="h-12 w-auto" width="301" height="156" />

    <div class="mt-8 w-full max-w-[560px]">
      <!-- Success header -->
      <div class="flex flex-col items-center gap-3 text-center">
        <span class="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <span class="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white">
            <AppIcon :path="mdiCheck" :size="34" />
          </span>
        </span>
        <AuthRoleBadge :label="t(`auth.${variant}.badge`)" :tone="variant" />
        <h1 class="text-2xl font-bold text-[#101828]">{{ r("title") }}</h1>
        <p class="max-w-[440px] text-sm leading-6 text-[#6a7282]">{{ r("body") }}</p>
      </div>

      <!-- Application status timeline -->
      <section class="mt-6 rounded-2xl border border-[#eaecf0] bg-white p-5">
        <div class="mb-4 flex items-center justify-between">
          <span class="text-[15px] font-bold text-[#101828]">{{ r("status") }}</span>
          <span class="rounded-md bg-[#f2f4f7] px-2 py-1 text-xs font-semibold text-[#475467]" dir="ltr">
            {{ reference || r("ref") }}
          </span>
        </div>

        <ol class="flex flex-col">
          <li v-for="(state, i) in timelineStates" :key="i" class="flex gap-3">
            <div class="flex flex-col items-center">
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2"
                :class="state === 'done'
                  ? 'border-primary bg-primary text-white'
                  : state === 'active'
                    ? 'border-primary bg-white text-primary ring-4 ring-primary/15'
                    : 'border-[#e5e7eb] bg-white text-[#98a2b3]'"
              >
                <AppIcon v-if="state === 'done'" :path="mdiCheck" :size="15" />
                <span v-else class="h-2 w-2 rounded-full" :class="state === 'active' ? 'bg-primary' : 'bg-[#cbd5e1]'" />
              </span>
              <span
                v-if="i < 2"
                class="my-1 w-0.5 flex-1 rounded-full"
                :class="state === 'done' ? 'bg-primary' : 'bg-[#e5e7eb]'"
              />
            </div>
            <div class="pb-5">
              <p class="text-sm font-bold text-[#101828]">{{ t(`auth.${variant}.review.timeline.${i}.title`) }}</p>
              <p class="mt-0.5 text-xs text-[#6a7282]">{{ t(`auth.${variant}.review.timeline.${i}.sub`) }}</p>
            </div>
          </li>
        </ol>
      </section>

      <!-- While you wait -->
      <section class="mt-4 rounded-2xl bg-[#e8f7f6] p-5">
        <p class="text-sm font-bold text-[#0b3b38]">{{ r("wait_title") }}</p>
        <p class="mt-1 text-xs font-semibold text-[#0f766e]">{{ r("wait_lead") }}</p>
        <ul class="mt-3 flex flex-col gap-2">
          <li v-for="(w, i) in waitItems" :key="i" class="text-sm text-[#0b3b38]">{{ w }}</li>
        </ul>
      </section>

      <!-- Actions -->
      <div class="mt-6 flex flex-col items-center gap-3">
        <NuxtLink
          :to="localePath('/')"
          class="w-full rounded-xl bg-primary py-3.5 text-center text-base font-bold text-white transition hover:bg-primary-deep"
        >
          {{ r("cta") }}
        </NuxtLink>
        <NuxtLink :to="localePath('/')" class="text-[13px] font-semibold text-[#6a7282] hover:text-[#101828]">
          {{ r("back_home") }}
        </NuxtLink>
      </div>

      <p class="mt-8 text-center text-xs text-[#98a2b3]" dir="ltr">©Riadiat 2024</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiCheck } from "@mdi/js";

const props = defineProps<{ variant: "guide" | "company"; reference?: string }>();

const { t, tm, rt } = useI18n();
const localePath = useLocalePath();

const r = (key: string) => t(`auth.${props.variant}.review.${key}`);
const timelineStates = ["done", "active", "pending"] as const;
const waitItems = computed(() =>
  (tm(`auth.${props.variant}.review.wait`) as unknown[]).map((m) => rt(m as never))
);
</script>
