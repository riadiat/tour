<template>
  <!-- Inline status banner between the account and payment cards. `warning`
       (ember) nudges the guest to verify their phone; `success` (teal) confirms
       the account is ready. Logical text-start keeps it right-aligned in RTL. -->
  <p
    class="rounded-card border px-4 py-3 text-sm font-semibold"
    :class="
      tone === 'success'
        ? 'border-primary/15 bg-primary/10 text-primary-deep'
        : 'border-accent/15 bg-accent/10 text-accent-deep'
    "
    role="status"
  >
    {{ text }}
  </p>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ text: string; tone?: "warning" | "success" }>(), {
  tone: "warning",
});
</script>
