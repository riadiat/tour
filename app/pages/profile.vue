<template>
  <ProfileView />
</template>

<script setup lang="ts">
// Thin page: the account dashboard is composed entirely in ProfileView.
const { t } = useI18n();

useSeoMeta({
  title: () => t("profile.seo_title"),
});
</script>
