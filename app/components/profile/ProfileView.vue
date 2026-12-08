<template>
  <div class="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
    <!-- Sidebar leads the DOM so it sits on the start (right) edge on desktop
         and shows first when the columns stack on mobile. -->
    <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
      <ProfileSidebar
        :user="profile.user"
        :nav="nav"
        class="lg:sticky lg:top-24 lg:self-start"
        @select="onNav"
      />

      <div class="flex min-w-0 flex-1 flex-col gap-6 lg:gap-7">
        <ProfileRegistrationBanner />

        <ProfileDetailsForm v-if="section === 'details'" @close="openSection(null)" />

        <template v-else>
          <ProfileHeader :name="profile.user.name" />
          <ProfileNextTrip v-if="profile.nextTrip" :trip="profile.nextTrip" />
          <ProfileStats :stats="profile.stats" />
          <ProfileBookings
            :tabs="profile.bookingTabs"
            :bookings="profile.bookings"
            @select="setTab"
          />
          <ProfileCustomRequest :request="profile.customRequest" />

          <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ProfileNotifications :items="profile.notifications" />
            <ProfileFavorites
              :favorites="profile.favorites"
              :count="profile.favoritesCount"
            />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ProfileNavItem } from "~/composables/useProfile";

// Composition root for the account dashboard — lays out the sidebar + content
// columns; each section is its own component. The open section lives in the
// URL (`?section=details`) so a refresh keeps it.
const { profile, setTab } = useProfile();
const { logout } = useAuth();
const route = useRoute();
const router = useRouter();

const section = computed(() => (route.query.section === "details" ? "details" : null));

const nav = computed<ProfileNavItem[]>(() =>
  profile.value.nav.map((item) => ({
    ...item,
    active: item.key === "details" ? section.value === "details" : item.key === "bookings" ? !section.value : false,
  }))
);

function openSection(value: "details" | null) {
  const query = { ...route.query };
  if (value) query.section = value;
  else delete query.section;
  router.replace({ query });
  if (import.meta.client) window.scrollTo({ top: 0, behavior: "smooth" });
}

function onNav(item: ProfileNavItem) {
  if (item.key === "logout") return logout();
  if (item.key === "details") return openSection("details");
  if (item.key === "bookings") return openSection(null);
  // The other sections (custom requests, favorites, payments, notifications,
  // language) have no screens of their own yet.
}
</script>
