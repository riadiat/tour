<template>
  <div class="min-h-dvh bg-bg">
    <CompanyTopbar :user="user" @toggle-nav="navOpen = !navOpen" />

    <!-- Natural RTL flow: the sidebar leads the DOM, so it sits on the start
         (right) edge in Arabic and the left edge in English. -->
    <div class="flex">
      <CompanySidebar :nav="navWithBadges" :open="navOpen" @close="navOpen = false" />

      <main class="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div class="mx-auto w-full max-w-[1108px]">
          <slot />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
// Shell for the tourism-company portal: topbar + start-edge nav rail (a
// slide-in drawer below `lg`). Pages supply only their main content.
const { user, nav, to } = useCompanyDashboard();

// Count pills (e.g. open requests) come from `GET company/dashboard → nav_badges`.
const summary = useCompanySummary();
const navWithBadges = computed(() => {
  const badges = rawObj(rawData(summary.data.value).nav_badges) ?? {};
  const badgeFor = (path: string) => {
    const n = rawNum(badges[path.replace(/^\//, "")]);
    return n ? String(n) : undefined;
  };
  const withBadge = (item: (typeof nav.value.main)[number]) => {
    const path = item.to === to() ? "dashboard" : item.to.slice(to().length);
    return { ...item, badge: badgeFor(path) };
  };
  return { main: nav.value.main.map(withBadge), footer: nav.value.footer.map(withBadge) };
});

const navOpen = ref(false);

// Close the mobile drawer whenever the user navigates.
const route = useRoute();
watch(
  () => route.fullPath,
  () => (navOpen.value = false)
);
</script>
