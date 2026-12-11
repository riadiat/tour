<template>
  <div class="flex min-h-dvh flex-col bg-bg">
    <GuideTopbar :user="dashboard.user" />

    <div class="mx-auto w-full max-w-container flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <!-- Sidebar leads the DOM so it sits on the start (right) edge on desktop.
           Below `lg` it is hidden and the same nav opens as a drawer (☰). -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <GuideSidebar :nav="nav" class="hidden lg:sticky lg:top-8 lg:block lg:self-start" />
        <main class="min-w-0 flex-1">
          <slot />
        </main>
      </div>
    </div>

    <GuideNavDrawer :nav="nav" :user="dashboard.user" />
  </div>
</template>

<script setup lang="ts">
// Shell for the tour-guide portal: full-width topbar + a right-hand nav rail.
// Pages supply only the main content; the sidebar/topbar come from here.
const { dashboard } = useGuideDashboard();

// Help shows unread support replies (`tours/support/unread-count`).
const localePath = useLocalePath();
const { count: supportUnread } = useSupportUnread();
const nav = computed(() =>
  dashboard.value.nav.map((item) =>
    item.to === localePath("/guide/help") && supportUnread.value ? { ...item, badge: String(supportUnread.value) } : item
  )
);

// Saved interface language (`tours/guide/settings → locale`): applied once per
// account on entering the dashboard (a full load, or right after signing in),
// so the guide lands in the language they chose. Later switches go through
// the settings page, which saves them, so they aren't undone here. The
// request is shared with the settings page (one GET per load).
const { locale } = useI18n();
const switchLocalePath = useSwitchLocalePath();
const { user } = useAuth();
const { savedLocale, ready } = useGuideSettings();
const appliedFor = useState<string | null>("guide.localeAppliedFor", () => null);
// Loop guard: set when we redirect for the saved language, and read on the
// page we land on. If that page would redirect again (e.g. the settings still
// say the old language because the save hadn't landed yet), it stays put
// instead of bouncing between /x and /en/x. Short-lived on purpose.
const localeHop = useCookie<string | null>("guide_locale_hop", { maxAge: 30, sameSite: "lax", path: "/" });

function applySavedLocale() {
  const owner = String(user.value?.id ?? "");
  const saved = savedLocale.value;
  if (!saved || appliedFor.value === owner) return;
  appliedFor.value = owner;
  const hopped = !!localeHop.value;
  if (hopped) localeHop.value = null;
  if (saved === locale.value || hopped) return;
  // Only full loads can bounce (the client applies this once per account).
  if (import.meta.server) localeHop.value = saved;
  // Same page and query in the saved language (switchLocalePath keeps both).
  return navigateTo(switchLocalePath(saved), { replace: true, redirectCode: 302 });
}

if (import.meta.server) {
  // Redirect before anything renders in the wrong language.
  await ready;
  await applySavedLocale();
} else {
  watch(savedLocale, () => applySavedLocale(), { immediate: true });
}
</script>
