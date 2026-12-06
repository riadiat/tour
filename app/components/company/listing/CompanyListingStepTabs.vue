<template>
  <nav class="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" :aria-label="label">
    <ol class="flex w-max gap-2">
      <li v-for="(step, i) in steps" :key="step.id">
        <a
          :href="`#${step.id}`"
          class="inline-flex items-center gap-2 whitespace-nowrap rounded-surface px-3.5 py-2 text-[13px] font-semibold transition"
          :class="active === step.id ? 'bg-primary-darkest text-white' : 'border border-border bg-surface text-fg hover:border-primary'"
          :aria-current="active === step.id ? 'step' : undefined"
          @click="active = step.id"
        >
          <span :class="active === step.id ? 'text-white/70' : 'text-fg-subtle'">{{ i + 1 }}</span>
          {{ step.label }}
        </a>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
// Section jump-links for the long listing form; scroll horizontally on mobile.
const props = defineProps<{ steps: { id: string; label: string }[]; label?: string }>();

const active = ref(props.steps[0]?.id);
</script>
