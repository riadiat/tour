<template>
  <aside class="flex w-full flex-col gap-4 lg:w-[300px] lg:shrink-0">
    <ProfileCard :user="user" />
    <ProfileNav :items="nav" />
    <ProfileHelpCard />
  </aside>
</template>

<script setup lang="ts">
import type { ProfileNavItem, ProfileUser } from "~/composables/useProfile";

defineProps<{ user: ProfileUser; nav: ProfileNavItem[] }>();
</script>
