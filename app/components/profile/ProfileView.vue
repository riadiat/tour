<template>
  <div class="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
    <!-- Sidebar leads the DOM so it sits on the start (right) edge on desktop
         and shows first when the columns stack on mobile. -->
    <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
      <ProfileSidebar
        :user="profile.user"
        :nav="profile.nav"
        class="lg:sticky lg:top-24 lg:self-start"
      />

      <div class="flex min-w-0 flex-1 flex-col gap-6 lg:gap-7">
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
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Composition root for the account dashboard — owns the sample data and lays
// out the sidebar + content columns; each section is its own component.
const { profile, setTab } = useProfile();
</script>
