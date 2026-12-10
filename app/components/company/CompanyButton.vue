<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : type"
    class="inline-flex items-center justify-center gap-2 rounded-tile font-bold transition disabled:cursor-not-allowed disabled:opacity-60"
    :class="[variantClass, sizeClass]"
  >
    <AppIcon v-if="icon" :path="icon" :size="size === 'sm' ? 16 : 18" />
    <slot />
  </component>
</template>

<script setup lang="ts">
import { NuxtLink } from "#components";

// One button style shared across the dashboard's many actions. Renders as a
// <button> by default, or a <NuxtLink> when `to` is supplied.
type Variant = "primary" | "dark" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const props = withDefaults(
  defineProps<{
    variant?: Variant;
    size?: Size;
    icon?: string;
    to?: string;
    type?: "button" | "submit";
  }>(),
  { variant: "primary", size: "md", type: "button" }
);

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary-fill text-white hover:bg-primary-fill-hover",
  dark: "bg-primary-darkest text-white hover:opacity-90",
  outline: "border border-fg-subtle/50 bg-surface text-fg hover:border-primary hover:text-primary-deep",
  ghost: "text-primary-deep hover:bg-primary/10",
  danger: "border border-danger/60 bg-surface text-danger-deep hover:bg-danger/10",
};

const SIZES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-meta",
  md: "px-4 py-[9px] text-sm",
  lg: "px-5 py-3.5 text-base",
};

const variantClass = computed(() => VARIANTS[props.variant]);
const sizeClass = computed(() => SIZES[props.size]);
</script>
