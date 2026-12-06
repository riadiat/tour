<template>
  <div class="min-h-screen bg-bg">
    <CompanyTopbar :user="user" @toggle-nav="navOpen = !navOpen" />

    <!-- Natural RTL flow: the sidebar leads the DOM, so it sits on the start
         (right) edge in Arabic and the left edge in English. -->
    <div class="flex">
      <CompanySidebar :nav="nav" :open="navOpen" @close="navOpen = false" />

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
const { user, nav } = useCompanyDashboard();

const navOpen = ref(false);

// Close the mobile drawer whenever the user navigates.
const route = useRoute();
watch(
  () => route.fullPath,
  () => (navOpen.value = false)
);
</script>
