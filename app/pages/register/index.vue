<template>
  <AuthShell variant="select" :back-to="localePath('/')">
    <div class="flex flex-col gap-5">
      <div class="flex flex-col gap-1 text-center">
        <h1 class="text-[26px] font-bold text-[#101828] sm:text-[28px]">{{ t("auth.select.title") }}</h1>
        <p class="text-sm text-[#6a7282]">{{ t("auth.select.subtitle") }}</p>
      </div>

      <!-- Account type cards -->
      <div class="flex flex-col gap-3">
        <button
          v-for="opt in roles"
          :key="opt.key"
          type="button"
          class="flex items-start gap-3 rounded-2xl border p-4 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          :class="role === opt.key ? 'border-primary bg-[#f3fbfa]' : 'border-[#e5e7eb] bg-white hover:border-primary/50'"
          :aria-pressed="role === opt.key"
          @click="role = opt.key"
        >
          <span
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            :class="opt.key === 'guide' ? 'bg-[#fdeee6] text-[#c2571f]' : 'bg-[#e3f5f4] text-[#0f766e]'"
          >
            <AppIcon :path="opt.icon" :size="24" />
          </span>

          <div class="min-w-0 flex-1">
            <p class="text-base font-bold text-[#101828]">{{ t(opt.title) }}</p>
            <p class="mt-0.5 text-[13px] leading-5 text-[#6a7282]">{{ t(opt.sub) }}</p>
            <ul class="mt-2.5 flex flex-col gap-1.5">
              <li
                v-for="(p, i) in points(opt.points)"
                :key="i"
                class="flex items-center gap-1.5 text-[12px] text-[#475467]"
              >
                <AppIcon :path="mdiCheckCircle" :size="14" class="shrink-0 text-primary" />
                {{ p }}
              </li>
            </ul>
          </div>

          <span
            class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition"
            :class="role === opt.key ? 'border-primary' : 'border-[#cbd5e1]'"
          >
            <span v-if="role === opt.key" class="h-2.5 w-2.5 rounded-full bg-primary" />
          </span>
        </button>
      </div>

      <!-- Prep checklist -->
      <div class="rounded-xl bg-[#fffaeb] p-4">
        <p class="text-[13px] font-bold text-[#b54708]">{{ t("auth.select.prep_title") }}</p>
        <ul class="mt-2 flex list-none flex-col gap-1.5 text-[12px] leading-5 text-[#92610a]">
          <li v-for="(p, i) in prep" :key="i" class="flex gap-1.5">
            <span>•</span><span>{{ p }}</span>
          </li>
        </ul>
      </div>

      <!-- Continue -->
      <NuxtLink
        :to="registerPath"
        class="w-full rounded-xl bg-primary py-3.5 text-center text-base font-bold text-white transition hover:bg-primary-deep"
      >
        {{ role === "guide" ? t("auth.select.continue_guide") : t("auth.select.continue_company") }}
      </NuxtLink>

      <!-- Visitor note -->
      <div class="flex items-center justify-center gap-1.5 rounded-xl bg-[#f6f8f9] px-4 py-3 text-[13px]">
        <NuxtLink :to="localePath('/register/visitor')" class="font-bold text-primary hover:underline">
          {{ t("auth.select.visitor_link") }}
        </NuxtLink>
        <span class="text-[#6a7282]">{{ t("auth.select.visitor_q") }}</span>
      </div>

      <!-- Riadiat account -->
      <div class="flex flex-col items-start gap-2 rounded-xl bg-[#f4ebff] p-4 text-start">
        <p class="text-sm font-bold text-[#6941c6]">{{ t("auth.select.riadiat_q") }}</p>
        <p class="text-[12px] text-[#7a5af8]">{{ t("auth.select.riadiat_sub") }}</p>
        <NuxtLink
          :to="riadiatLink"
          class="mt-1 w-full rounded-lg bg-[#7a5af8] py-2.5 text-center text-sm font-bold text-white transition hover:bg-[#6941c6]"
        >
          {{ t("auth.select.riadiat_btn") }}
        </NuxtLink>
      </div>

      <div class="flex items-center gap-2.5">
        <span class="h-px flex-1 bg-[#eaecf0]" />
      </div>

      <p class="flex items-center justify-center gap-1.5 text-[13px]">
        <NuxtLink :to="localePath('/login')" class="font-bold text-primary hover:underline">
          {{ t("auth.signin_here") }}
        </NuxtLink>
        <span class="text-[#6a7282]">{{ t("auth.have_account") }}</span>
      </p>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { mdiCheckCircle, mdiAccountTieOutline, mdiDomain } from "@mdi/js";

// Choosing an account type is for guests; signed-in accounts go home.
definePageMeta({ layout: "auth", middleware: "guest" });

const { t, tm, rt } = useI18n();
const localePath = useLocalePath();

useHead({ title: () => `${t("auth.select.title")} | ${t("brand")}` });

// `?as=guide|company` (footer "join as a guide" / "register a company" links)
// preselects the role; anything else keeps the default.
const route = useRoute();
const role = ref<"guide" | "company">(route.query.as === "company" ? "company" : "guide");

// "Sign in with Riadiat": a Riadiat account is the same account, so sign in on
// /login (Riadiat method preselected) and come back to the chosen role's
// sign-up, which skips the account step for a signed-in user. Already signed
// in → go straight there.
const { isAuthenticated } = useAuth();
const registerPath = computed(() => localePath(role.value === "guide" ? "/register/guide" : "/register/company"));
// `from=riadiat` lets the guest-only wizard admit the freshly signed-in visitor
// account (middleware/guest.ts); anyone else signed in is sent home.
const riadiatLink = computed(() => {
  const target = `${registerPath.value}?from=riadiat`;
  return isAuthenticated.value
    ? target
    : { path: localePath("/login"), query: { method: "riadiat", redirect: target } };
});

const roles = [
  {
    key: "guide" as const,
    title: "auth.select.guide_title",
    sub: "auth.select.guide_sub",
    points: "auth.select.guide_points",
    icon: mdiAccountTieOutline,
  },
  {
    key: "company" as const,
    title: "auth.select.company_title",
    sub: "auth.select.company_sub",
    points: "auth.select.company_points",
    icon: mdiDomain,
  },
];

const points = (key: string) => (tm(key) as unknown[]).map((m) => rt(m as never));
const prep = computed(() => (tm("auth.select.prep") as unknown[]).map((m) => rt(m as never)));
</script>
