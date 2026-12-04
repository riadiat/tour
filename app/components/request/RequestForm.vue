<template>
  <!-- The five request sections, each its own card. Submitting is driven by the
       summary CTA, but the <form> wrapper keeps the fields a single group. -->
  <form class="flex flex-col gap-6" @submit.prevent="submit">
    <RequestSection :index="1" :title="t('request.sections.type')">
      <RequestTypeCards :title="t('request.sections.type')" />
    </RequestSection>

    <RequestSection :index="2" :title="t('request.sections.where')">
      <RequestWhereWhen />
    </RequestSection>

    <RequestSection :index="3" :title="t('request.sections.budget')">
      <RequestBudgetInterests />
    </RequestSection>

    <RequestSection :index="4" :title="t('request.sections.services')">
      <RequestServices />
    </RequestSection>

    <RequestSection :index="5" :title="t('request.sections.contact')">
      <RequestContact />
    </RequestSection>
  </form>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { submit } = useTripRequest();
</script>
