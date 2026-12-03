<template>
  <section>
    <!-- Collapsible section header -->
    <button
      type="button"
      class="flex w-full items-center gap-2 py-1 text-start"
      :aria-expanded="open"
      @click="open = !open"
    >
      <AppIcon
        :path="mdiChevronDown"
        :size="16"
        class="shrink-0 text-fg-muted transition-transform duration-200"
        :class="{ '-rotate-180': open }"
      />
      <span class="flex-1 text-base text-fg">{{ t(group.titleKey) }}</span>
    </button>

    <ul v-show="open" class="mt-2 flex flex-col">
      <!-- Synthetic "all" row: selected when the group has no explicit picks. -->
      <li>
        <button
          type="button"
          class="flex w-full items-center gap-2 py-2 text-start"
          @click="selectAll"
        >
          <span
            class="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition"
            :class="
              isAll
                ? 'border-primary bg-primary text-white'
                : 'border-fg-subtle/50 bg-surface'
            "
          >
            <AppIcon v-if="isAll" :path="mdiCheck" :size="12" />
          </span>
          <span class="flex-1 text-sm text-fg">{{ t("tours.all") }}</span>
          <span class="text-sm text-fg-muted">({{ totalCount }})</span>
        </button>
      </li>

      <li v-for="opt in group.options" :key="opt.value">
        <button
          type="button"
          class="flex w-full items-center gap-2 py-2 text-start"
          @click="toggle(opt.value)"
        >
          <span
            class="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition"
            :class="
              isChecked(opt.value)
                ? 'border-primary bg-primary text-white'
                : 'border-fg-subtle/50 bg-surface'
            "
          >
            <AppIcon v-if="isChecked(opt.value)" :path="mdiCheck" :size="12" />
          </span>
          <span class="flex-1 text-sm text-fg-muted">{{ t(opt.labelKey) }}</span>
          <span class="text-sm text-fg-subtle">({{ opt.count }})</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiCheck } from "@mdi/js";
import type { FilterGroup } from "~/composables/useToursCatalog";

const props = defineProps<{ group: FilterGroup }>();
const selected = defineModel<string[]>({ required: true });

const { t } = useI18n();

const open = ref(true);

const totalCount = computed(() =>
  props.group.options.reduce((sum, o) => sum + o.count, 0)
);
const isAll = computed(() => selected.value.length === 0);

function isChecked(value: string) {
  return selected.value.includes(value);
}
function selectAll() {
  selected.value = [];
}
function toggle(value: string) {
  selected.value = isChecked(value)
    ? selected.value.filter((v) => v !== value)
    : [...selected.value, value];
}
</script>
