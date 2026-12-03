<template>
  <!-- The planner card: one white surface holding every input, divided into
       stacked sections with generous spacing to match the Figma layout. -->
  <div class="flex flex-col gap-7 rounded-card bg-surface p-5 shadow-card ring-1 ring-black/5 sm:p-7 md:p-8">
    <PlanPromptField />
    <PlanOptions />
    <PlanBudget />
    <PlanInterests />
    <PlanActions @suggest="$emit('suggest')" @custom="$emit('custom')" />
  </div>
</template>

<script setup lang="ts">
defineEmits<{ suggest: []; custom: [] }>();
</script>
