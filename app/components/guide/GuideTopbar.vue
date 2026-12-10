<template>
  <header class="border-b border-border bg-surface">
    <div
      class="mx-auto flex max-w-container items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8"
    >
      <!-- Below `lg` the sidebar is hidden: ☰ opens it as a drawer (GuideNavDrawer). -->
      <button
        id="guide-nav-toggle"
        type="button"
        :aria-label="t('guide.nav.open_menu')"
        :aria-expanded="navOpen"
        aria-controls="guide-nav-drawer"
        class="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-bg text-fg-muted transition hover:text-primary-deep lg:hidden"
        @click="toggleNav"
      >
        <AppIcon :path="mdiMenu" :size="20" />
      </button>

      <!-- Brand leads on the start (right) edge. -->
      <NuxtLink :to="localePath('/')" class="shrink-0">
        <NuxtImg
          src="/img/brand/logo-dark.svg"
          :alt="t('guide.brand')"
          width="104"
          height="36"
          class="h-9 w-auto dark:hidden"
        />
        <NuxtImg
          src="/img/brand/logo-light.svg"
          :alt="t('guide.brand')"
          width="104"
          height="36"
          class="hidden h-9 w-auto dark:block"
        />
      </NuxtLink>

      <!-- Back-to-site link: centered, text hidden on the narrowest screens. -->
      <NuxtLink
        :to="localePath('/')"
        class="mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-primary-deep transition hover:bg-primary/10"
      >
        <span class="hidden sm:inline">{{ t("guide.back_home") }}</span>
        <AppIcon :path="mdiChevronLeft" :size="18" class="ltr:-scale-x-100" />
      </NuxtLink>

      <!-- Search + alerts + avatar sit on the end (left) edge. -->
      <div class="flex shrink-0 items-center gap-2 sm:gap-3">
        <!-- Searches the guide's client requests (/guide/requests?q=…). -->
        <form
          role="search"
          class="hidden items-center gap-2 rounded-full border border-border bg-bg px-3 py-2 text-fg-muted focus-within:border-primary md:flex"
          @submit.prevent="submitSearch"
        >
          <button type="submit" class="shrink-0 transition hover:text-primary-deep" :aria-label="t('guide.search_label')">
            <AppIcon :path="mdiMagnify" :size="18" />
          </button>
          <input
            v-model="query"
            type="search"
            :aria-label="t('guide.search_label')"
            :placeholder="t('guide.search_placeholder')"
            class="w-32 bg-transparent text-sm text-fg outline-none placeholder:text-fg-subtle lg:w-44"
          />
        </form>

        <!-- Notifications -->
        <div ref="alertsRef" class="relative">
          <button
            type="button"
            :aria-label="t('guide.notifications')"
            :aria-expanded="openMenu === 'alerts'"
            aria-haspopup="true"
            class="relative grid size-10 place-items-center rounded-full border border-border bg-bg text-fg-muted transition hover:text-primary-deep"
            @click="toggle('alerts')"
          >
            <AppIcon :path="mdiBellOutline" :size="20" />
            <!-- Only when the API reported unread notifications. -->
            <span
              v-if="unreadCount"
              class="absolute end-1.5 top-1.5 size-2 rounded-full bg-accent ring-2 ring-surface"
            />
            <span v-if="unreadCount" class="sr-only">{{ t("guide.alerts.unread_count", { n: unreadCount }) }}</span>
          </button>

          <div
            v-if="openMenu === 'alerts'"
            class="absolute end-0 top-full z-50 mt-2 flex max-h-[70vh] w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-surface border border-border bg-surface shadow-dropdown"
          >
            <div class="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <p class="font-bold text-fg">{{ t("guide.alerts.title") }}</p>
              <button
                v-if="unreadCount"
                type="button"
                class="text-xs font-semibold text-primary-deep hover:underline"
                @click="markAllRead"
              >
                {{ t("guide.alerts.mark_all") }}
              </button>
            </div>

            <div class="min-h-0 flex-1 overflow-y-auto">
              <p v-if="alertsPending && !alertsLoaded" class="px-4 py-8 text-center text-sm text-fg-muted">
                {{ t("guide.loading") }}
              </p>
              <p v-else-if="alertsError && !alertsLoaded" class="px-4 py-8 text-center text-sm text-fg-muted" role="alert">
                {{ t("guide.alerts.load_error") }}
              </p>
              <p v-else-if="!notifications.length" class="px-4 py-8 text-center text-sm text-fg-muted">
                {{ t("guide.alerts.empty") }}
              </p>
              <ul v-else class="divide-y divide-border">
                <li v-for="n in notifications" :key="n.id">
                  <button
                    type="button"
                    class="flex w-full items-start gap-3 px-4 py-3 text-start transition hover:bg-bg"
                    :class="n.read ? '' : 'bg-primary/5'"
                    @click="markRead(n.id)"
                  >
                    <span
                      class="mt-1.5 size-2 shrink-0 rounded-full"
                      :class="n.read ? 'bg-transparent' : 'bg-accent'"
                      :aria-label="n.read ? undefined : t('guide.alerts.unread')"
                    />
                    <span class="flex min-w-0 flex-col gap-0.5">
                      <span v-if="n.title" class="text-sm font-semibold text-fg">{{ n.title }}</span>
                      <span v-if="n.message" class="text-sm text-fg-muted">{{ n.message }}</span>
                      <span v-if="n.createdAt" class="text-xs text-fg-muted">{{ when(n.createdAt) }}</span>
                    </span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Account menu -->
        <div ref="accountRef" class="relative">
          <button
            type="button"
            :aria-label="t('guide.menu.open')"
            :aria-expanded="openMenu === 'account'"
            aria-haspopup="menu"
            class="grid size-10 place-items-center rounded-full bg-primary-fill text-sm font-bold text-white transition hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-fill"
            @click="toggle('account')"
          >
            {{ initial }}
          </button>

          <div
            v-if="openMenu === 'account'"
            role="menu"
            class="absolute end-0 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-surface border border-border bg-surface p-1.5 shadow-dropdown"
          >
            <div class="px-3 py-2">
              <p class="truncate font-bold text-fg">{{ user.name || account?.name }}</p>
              <p v-if="account?.email" class="truncate text-xs text-fg-muted" dir="ltr">{{ account.email }}</p>
            </div>
            <div class="my-1 h-px bg-border" />

            <NuxtLink
              v-if="publicId"
              :to="localePath(`/guides/${publicId}`)"
              role="menuitem"
              :class="itemClass"
            >
              <AppIcon :path="mdiAccountCircleOutline" :size="18" />
              {{ t("guide.menu.public_profile") }}
            </NuxtLink>
            <NuxtLink :to="localePath('/guide/settings')" role="menuitem" :class="itemClass">
              <AppIcon :path="mdiCogOutline" :size="18" />
              {{ t("guide.menu.settings") }}
            </NuxtLink>
            <NuxtLink :to="localePath('/')" role="menuitem" :class="itemClass">
              <AppIcon :path="mdiHomeOutline" :size="18" />
              {{ t("guide.menu.back_site") }}
            </NuxtLink>

            <div class="my-1 h-px bg-border" />
            <button
              type="button"
              role="menuitem"
              class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger-deep transition hover:bg-danger/10"
              @click="logout"
            >
              <AppIcon :path="mdiLogout" :size="18" />
              {{ t("guide.menu.logout") }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import {
  mdiMagnify,
  mdiBellOutline,
  mdiChevronLeft,
  mdiAccountCircleOutline,
  mdiCogOutline,
  mdiHomeOutline,
  mdiLogout,
  mdiMenu,
} from "@mdi/js";
import type { GuideUser } from "~/composables/useGuideDashboard";

const props = defineProps<{ user: GuideUser }>();

const { t, locale } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const { user: account, logout } = useAuth();
const { open: navOpen, toggle: toggleNav } = useGuideNav();

const initial = computed(() => (props.user.name || account.value?.name || "").trim().charAt(0));

const itemClass =
  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-fg-muted transition hover:bg-primary/10 hover:text-primary-deep";

// ── Search: the guide's client requests, filtered on /guide/requests ─────────
const query = ref(typeof route.query.q === "string" ? route.query.q : "");
function submitSearch() {
  const q = query.value.trim();
  navigateTo({ path: localePath("/guide/requests"), query: q ? { q } : {} });
}

// ── Dropdowns (one open at a time) ───────────────────────────────────────────
const openMenu = ref<"alerts" | "account" | null>(null);
const alertsRef = ref<HTMLElement | null>(null);
const accountRef = ref<HTMLElement | null>(null);

const {
  items: notifications,
  unreadCount,
  loaded: alertsLoaded,
  pending: alertsPending,
  error: alertsError,
  reload: reloadAlerts,
  markRead,
  markAllRead,
} = useNotifications();
const { publicId, load: loadPublicId } = useGuidePublicId();

function toggle(menu: "alerts" | "account") {
  openMenu.value = openMenu.value === menu ? null : menu;
  if (openMenu.value === "alerts") reloadAlerts();
  if (openMenu.value === "account") loadPublicId();
}

const when = (value: string) =>
  formatDisplayDate(value.replace(" ", "T"), locale.value, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function onPointerDown(e: PointerEvent) {
  const el = openMenu.value === "alerts" ? alertsRef.value : openMenu.value === "account" ? accountRef.value : null;
  if (el && !el.contains(e.target as Node)) openMenu.value = null;
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape") openMenu.value = null;
}
onMounted(() => {
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("keydown", onKeydown);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  document.removeEventListener("keydown", onKeydown);
});
watch(
  () => route.fullPath,
  () => {
    openMenu.value = null;
    query.value = typeof route.query.q === "string" ? route.query.q : "";
  }
);
</script>
