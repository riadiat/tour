<template>
  <div class="min-h-dvh bg-bg">
    <CompanyTopbar :user="user" @toggle-nav="navOpen = !navOpen" />

    <!-- Natural RTL flow: the sidebar leads the DOM, so it sits on the start
         (right) edge in Arabic and the left edge in English. -->
    <div class="flex">
      <CompanySidebar :nav="navWithBadges" :open="navOpen" @close="navOpen = false" />

      <main class="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div class="mx-auto flex w-full max-w-[1108px] flex-col gap-6">
          <!-- Not approved yet (company-cycle doc §2): a banner instead of the
               old redirect. Only screens marked `allowInactive` (settings:
               profile + bank account) work before approval; the rest wait. -->
          <CompanyPendingBanner
            v-if="inactive"
            :rejected="rejected"
            :reason="rejectionReason"
            :request-number="requestNumber"
          />
          <CompanyComingSoon
            v-if="inactive && !route.meta.allowInactive"
            section
            :title="t('company.pending.locked_title')"
            :body="t('company.pending.locked_body')"
          />
          <slot v-else />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
// Shell for the tourism-company portal: topbar + start-edge nav rail (a
// slide-in drawer below `lg`). Pages supply only their main content.
const { t } = useI18n();
const { user, nav, to } = useCompanyDashboard();

// Approval state: `company/profile` opens before approval; any other screen's
// 403 `company_not_active` (api plugin) flags it too.
const { inactive, rejected, rejectionReason, requestNumber, status, blocked } = useCompanyProfile();
// Approved meanwhile: forget a 403 seen earlier in this session.
watch(status, (s) => {
  if (s?.value === "approved" && blocked.value === "company_not_active") blocked.value = null;
});

// 403 `not_a_company` (company-cycle doc §2): the account has no company
// application at all, so send it to registration instead of an empty dashboard.
const localePath = useLocalePath();
watch(
  blocked,
  (reason) => {
    if (reason !== "not_a_company") return;
    blocked.value = null;
    navigateTo(localePath("/register/company"), { replace: true });
  },
  { immediate: true }
);

// Count pills (e.g. open requests) come from `GET company/dashboard → nav_badges`;
// help shows unread support replies (`tours/support/unread-count`).
const summary = useCompanySummary();
const { count: supportUnread } = useSupportUnread();
const navWithBadges = computed(() => {
  const badges = rawObj(rawData(summary.data.value).nav_badges) ?? {};
  const badgeFor = (path: string) => {
    const n = rawNum(badges[path.replace(/^\//, "")]);
    return n ? String(n) : undefined;
  };
  const withBadge = (item: (typeof nav.value.main)[number]) => {
    const path = item.to === to() ? "dashboard" : item.to.slice(to().length);
    if (path === "/help") return { ...item, badge: supportUnread.value ? String(supportUnread.value) : undefined };
    return { ...item, badge: badgeFor(path) };
  };
  return { main: nav.value.main.map(withBadge), footer: nav.value.footer.map(withBadge) };
});

const navOpen = ref(false);
const route = useRoute();

// Close the mobile drawer whenever the user navigates.
watch(
  () => route.fullPath,
  () => (navOpen.value = false)
);
</script>
