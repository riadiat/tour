<template>
  <!-- Backdrop: mobile drawer only. -->
  <Transition
    enter-active-class="transition-opacity duration-200"
    enter-from-class="opacity-0"
    leave-active-class="transition-opacity duration-200"
    leave-to-class="opacity-0"
  >
    <div v-if="open" class="fixed inset-0 z-40 bg-black/40 lg:hidden" @click="emit('close')" />
  </Transition>

  <!-- One <aside>: a sticky rail on desktop, an off-canvas drawer below lg that
       slides in from the start edge (right in Arabic, left in English). -->
  <aside
    class="fixed inset-y-0 start-0 z-50 w-72 max-w-[85vw] overflow-y-auto border-e border-border bg-surface transition-transform duration-300 ease-state lg:sticky lg:top-[100px] lg:z-auto lg:h-[calc(100vh-100px)] lg:w-64 lg:max-w-none"
    :class="open ? 'translate-x-0' : 'max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full'"
    :aria-label="t('company.nav_label')"
  >
    <div class="flex items-center justify-end p-3 lg:hidden">
      <button
        type="button"
        class="grid size-10 place-items-center rounded-full text-fg transition hover:bg-bg"
        :aria-label="t('company.close_menu')"
        @click="emit('close')"
      >
        <AppIcon :path="mdiClose" :size="22" />
      </button>
    </div>

    <nav class="flex flex-col gap-8 px-6 pb-6 lg:pt-6">
      <ul class="flex flex-col gap-2">
        <li v-for="item in nav.main" :key="item.to">
          <CompanySidebarLink :item="item" :active="isActive(item)" />
        </li>
      </ul>

      <ul class="flex flex-col gap-2 border-t border-border pt-8">
        <li v-for="item in nav.footer" :key="item.to">
          <CompanySidebarLink :item="item" :active="isActive(item)" />
        </li>
      </ul>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { mdiClose } from "@mdi/js";
import type { CompanyNav, CompanyNavItem } from "~/composables/useCompanyDashboard";

defineProps<{ nav: CompanyNav; open: boolean }>();
const emit = defineEmits<{ close: [] }>();

const { t } = useI18n();
const route = useRoute();
const { to } = useCompanyDashboard();

// Escape closes the mobile drawer.
const onKeydown = (e: KeyboardEvent) => e.key === "Escape" && emit("close");
onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeydown));

// The dashboard root matches only exactly (every screen lives under it), while
// section roots stay lit on nested pages (a request's offer keeps "Requests"
// active, a booking's travelers page keeps "Bookings").
function isActive(item: CompanyNavItem) {
  const path = route.path;
  if (item.to === to()) return path === item.to;
  return path === item.to || path.startsWith(`${item.to}/`);
}
</script>
