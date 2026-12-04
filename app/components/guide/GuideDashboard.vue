<template>
  <div class="flex flex-col gap-7">
    <GuideWelcome :user="dashboard.user" />
    <GuideStats :stats="dashboard.stats" />
    <GuideWorkModes :modes="dashboard.workModes" />

    <!-- Upcoming (narrow) leads on the start (right); assignments fill the end. -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <GuideUpcoming :tours="dashboard.upcoming" />
      <GuideAssignments :requests="dashboard.assignments" class="lg:col-span-2" />
    </div>
  </div>
</template>

<script setup lang="ts">
// Composition root for the guide dashboard content — pulls the demo data and
// lays out the sections; each section is its own component.
const { dashboard } = useGuideDashboard();
</script>
