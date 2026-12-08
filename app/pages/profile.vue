<template>
  <ProfileView />
</template>

<script setup lang="ts">
// Thin page: the account dashboard is composed entirely in ProfileView.
const { t } = useI18n();
const localePath = useLocalePath();

// Everything on this page belongs to the signed-in account.
if (!useAuth().isAuthenticated.value) {
  await navigateTo(localePath("/login"));
}

useSeoMeta({
  title: () => t("profile.seo_title"),
});
</script>
