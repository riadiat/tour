<template>
  <!-- Radio group of request types. One column on mobile, two on small, four
       from lg — they flow naturally so the first option leads on the start edge
       (right in RTL). Content is genuinely centered, as in the design. -->
  <div class="flex flex-col gap-2">
  <div
    role="radiogroup"
    data-field="requestType"
    :aria-label="title"
    :aria-invalid="errors.requestType ? 'true' : undefined"
    :aria-describedby="errors.requestType ? 'request-type-error' : undefined"
    class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
  >
    <button
      v-for="type in requestTypes"
      :key="type.value"
      type="button"
      role="radio"
      :aria-checked="form.requestType === type.value"
      class="flex flex-col items-center gap-2 rounded-card border p-5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      :class="
        form.requestType === type.value
          ? 'border-primary-fill bg-primary/5 ring-1 ring-primary-fill'
          : errors.requestType
            ? 'border-danger bg-surface hover:border-primary/40'
            : 'border-border bg-surface hover:border-primary/40'
      "
      @click="form.requestType = type.value"
    >
      <!-- Radio dot sits above the label, matching the design. -->
      <span
        class="flex h-9 w-9 items-center justify-center rounded-full border-2 transition"
        :class="form.requestType === type.value ? 'border-primary' : 'border-border'"
      >
        <span
          v-if="form.requestType === type.value"
          class="h-3.5 w-3.5 rounded-full bg-primary"
        />
      </span>

      <span class="text-base font-bold text-fg">{{ type.title }}</span>
      <span v-if="type.desc" class="text-sm leading-relaxed text-fg-muted">{{ type.desc }}</span>
    </button>
  </div>
  <p v-if="errors.requestType" id="request-type-error" class="text-xs text-danger-deep">{{ errors.requestType }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string }>();

const { form, errors, requestTypes } = useTripRequest();
</script>
