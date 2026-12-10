<template>
  <div class="bg-bg">
    <div class="mx-auto flex max-w-container flex-col gap-10 px-4 py-10 md:px-8 md:py-14">
      <PlanHero />

      <div ref="formEl" class="flex scroll-mt-24 flex-col gap-8">
        <PlanForm @suggest="onSuggest" @custom="navigateTo(requestLink)" />
        <PlanSteps />
      </div>

      <div v-if="submitted" ref="suggestionsEl" class="scroll-mt-24">
        <PlanSuggestions @edit="scrollTo(formEl)" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Composition point for the "Plan your trip" page. All state lives in
// usePlanner() (shared via useState), so this view only wires the sections
// together and handles the smooth-scroll between the form and its results.
// The results (real tours) load only once "Suggest trips" is pressed.
const formEl = ref<HTMLElement | null>(null);
const suggestionsEl = ref<HTMLElement | null>(null);
const { requestLink } = usePlanner();
const submitted = usePlanSubmitted();

async function onSuggest() {
  // First press mounts the results, which fetch and then follow the form
  // live (re-fetching on every change), so later presses only scroll.
  submitted.value = true;
  await nextTick();
  scrollTo(suggestionsEl.value);
}

function scrollTo(el: HTMLElement | null) {
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
}
</script>
