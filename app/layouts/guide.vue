<template>
  <div class="flex min-h-screen flex-col bg-bg">
    <GuideTopbar :user="dashboard.user" />

    <div class="mx-auto w-full max-w-container flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <!-- Sidebar leads the DOM so it sits on the start (right) edge on desktop
           and shows first when the columns stack on mobile. -->
      <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
        <GuideSidebar :nav="dashboard.nav" class="lg:sticky lg:top-8 lg:self-start" />
        <main class="min-w-0 flex-1">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Shell for the tour-guide portal: full-width topbar + a right-hand nav rail.
// Pages supply only the main content; the sidebar/topbar come from here.
const { dashboard } = useGuideDashboard();
</script>
