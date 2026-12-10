<template>
  <header
    class="sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300 ease-state"
    :class="[
      overlay
        ? 'border-transparent bg-transparent text-white'
        : scrolled
          ? 'border-border bg-surface shadow-card-hover'
          : 'border-border bg-surface',
    ]"
  >
    <div
      class="mx-auto flex h-16 max-w-container items-center gap-4 px-4 md:h-20 md:px-8 lg:px-12"
    >
      <!-- Logo -->
      <NuxtLink
        :to="localePath('/')"
        class="flex shrink-0 items-center"
        :aria-label="t('brand')"
      >
        <NuxtImg
          :src="useWhiteLogo ? '/img/brand/logo-dark.svg' : '/img/brand/logo-light.svg'"
          :alt="t('brand')"
          width="172"
          height="64"
          class="h-8 w-auto md:h-9"
        />
      </NuxtLink>

      <!-- Desktop nav -->
      <nav class="ms-6 hidden items-center gap-1 lg:flex">
        <template v-for="item in navItems" :key="item.label">
          <!-- Dropdown item -->
          <div
            v-if="item.children"
            class="group relative"
          >
            <button
              type="button"
              class="flex items-center gap-1 rounded-lg px-3 py-2 font-medium transition"
              :class="overlay ? 'text-white/90 hover:text-white' : 'text-fg hover:text-primary-deep'"
            >
              {{ item.label }}
              <AppIcon
                :path="mdiChevronDown"
                :size="16"
                class="transition group-hover:rotate-180"
              />
            </button>
            <div
              class="invisible absolute start-0 top-full min-w-52 origin-top rounded-surface border border-border bg-surface p-1.5 opacity-0 shadow-dropdown transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
            >
              <NuxtLink
                v-for="child in item.children"
                :key="child.to"
                :to="child.to"
                class="block rounded-lg px-3 py-2 text-sm text-fg-muted transition hover:bg-primary/10 hover:text-primary-deep"
                :class="isActive(child.to) && 'bg-primary/10 font-bold text-primary-deep'"
              >
                {{ child.label }}
              </NuxtLink>
            </div>
          </div>

          <!-- Plain link -->
          <NuxtLink
            v-else
            :to="item.to"
            class="rounded-lg px-3 py-2 font-medium transition"
            :class="[
              overlay ? 'text-white/90 hover:text-white' : 'text-fg hover:text-primary-deep',
              isActive(item.to) && (overlay ? 'font-bold text-white' : 'font-bold text-primary-deep'),
            ]"
          >
            {{ item.label }}
          </NuxtLink>
        </template>
      </nav>

      <div class="ms-auto flex items-center gap-1.5 sm:gap-2">
        <!-- Expanding search -->
        <div
          ref="searchRef"
          class="hidden items-center overflow-hidden rounded-full border transition-[width,background,border-color] duration-300 ease-state md:flex"
          :class="
            searchOpen
              ? 'w-56 border-border bg-surface focus-within:shadow-focus-teal lg:w-64'
              : overlay
                ? 'w-10 border-transparent hover:bg-white/10'
                : 'w-10 border-transparent hover:bg-primary/10'
          "
        >
          <button
            type="button"
            class="flex h-10 w-10 shrink-0 items-center justify-center"
            :class="searchOpen ? 'text-fg-muted' : overlay ? 'text-white' : 'text-fg-muted'"
            :aria-label="t('actions.search')"
            @click="searchOpen ? submitSearch() : openSearch()"
          >
            <AppIcon :path="mdiMagnify" :size="20" />
          </button>
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            type="text"
            class="min-w-0 flex-1 bg-transparent pe-3 text-sm text-fg outline-none placeholder:text-fg-subtle"
            :placeholder="t('actions.search_placeholder')"
            :aria-label="t('actions.search')"
            :tabindex="searchOpen ? 0 : -1"
            @keyup.enter="submitSearch"
            @keyup.esc="searchOpen = false"
          />
        </div>

        <!-- Theme toggle -->
        <AppThemeToggle :class="overlay ? '!text-white hover:!bg-white/10' : ''" />

        <!-- Auth region (desktop) -->
        <div class="hidden items-center gap-2 lg:flex">
          <template v-if="isAuthenticated">
            <div class="group relative">
              <button
                type="button"
                class="flex items-center gap-2 rounded-full py-1 ps-1 pe-2 transition hover:bg-primary/10"
              >
                <img
                  :src="user?.image || DEFAULT_AVATAR"
                  alt=""
                  class="h-8 w-8 rounded-full object-cover"
                />
                <span class="text-sm text-fg-muted">{{ user?.name }}</span>
                <AppIcon :path="mdiChevronDown" :size="16" class="text-fg-muted" />
              </button>
              <div
                class="invisible absolute end-0 top-full min-w-44 rounded-surface border border-border bg-surface p-1.5 opacity-0 shadow-dropdown transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100"
              >
                <NuxtLink
                  v-for="link in accountLinks"
                  :key="link.to"
                  :to="link.to"
                  class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-fg-muted transition hover:bg-primary/10 hover:text-primary-deep"
                  :class="isActive(link.to) && 'bg-primary/10 font-bold text-primary-deep'"
                >
                  <AppIcon :path="link.icon" :size="18" />
                  {{ link.label }}
                </NuxtLink>

                <div class="my-1 h-px bg-border" />

                <button
                  type="button"
                  class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-danger-deep transition hover:bg-danger/10"
                  @click="logout"
                >
                  <AppIcon :path="mdiLogout" :size="18" />
                  {{ t("actions.logout") }}
                </button>
              </div>
            </div>
          </template>
          <template v-else>
            <NuxtLink
              :to="localePath('/login')"
              class="rounded-control px-3 py-2 text-sm transition"
              :class="overlay ? 'text-white hover:bg-white/10' : 'text-primary-deep hover:bg-primary-fill/10'"
            >
              {{ t("actions.login") }}
            </NuxtLink>
            <NuxtLink
              :to="localePath('/register')"
              class="rounded-control bg-primary-fill px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-fill-hover"
            >
              {{ t("actions.register") }}
            </NuxtLink>
          </template>
        </div>

        <!-- Mobile hamburger -->
        <button
          type="button"
          class="flex h-11 w-11 items-center justify-center rounded-lg lg:hidden"
          :class="overlay ? 'text-white' : 'text-fg'"
          :aria-label="t('actions.open_menu')"
          @click="drawer = true"
        >
          <AppIcon :path="mdiMenu" :size="26" />
        </button>
      </div>
    </div>
  </header>

  <!-- Mobile drawer -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-if="drawer"
        class="fixed inset-0 z-[60] bg-black/40 lg:hidden"
        @click="drawer = false"
      />
    </Transition>

    <Transition
      enter-active-class="transition-transform duration-300 ease-state"
      enter-from-class="ltr:translate-x-full rtl:-translate-x-full"
      leave-active-class="transition-transform duration-300 ease-state"
      leave-to-class="ltr:translate-x-full rtl:-translate-x-full"
    >
      <aside
        v-if="drawer"
        class="fixed inset-y-0 end-0 z-[70] flex w-80 max-w-[85vw] flex-col bg-surface shadow-dropdown lg:hidden"
      >
        <div class="flex items-center justify-between border-b border-border p-4">
          <NuxtImg
            :src="isDark ? '/img/brand/logo-dark.svg' : '/img/brand/logo-light.svg'"
            :alt="t('brand')"
            width="172"
            height="64"
            class="h-8 w-auto"
          />
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-lg text-fg"
            :aria-label="t('actions.close_menu')"
            @click="drawer = false"
          >
            <AppIcon :path="mdiClose" :size="22" />
          </button>
        </div>

        <nav class="flex-1 overflow-y-auto p-3">
          <template v-for="item in navItems" :key="item.label">
            <!-- Accordion group -->
            <div v-if="item.children">
              <button
                type="button"
                class="flex w-full items-center justify-between rounded-lg px-3 py-3 text-fg transition hover:bg-surface-muted"
                @click="openGroup = openGroup === item.label ? null : item.label"
              >
                {{ item.label }}
                <AppIcon
                  :path="mdiChevronDown"
                  :size="18"
                  class="text-fg-muted transition"
                  :class="openGroup === item.label && 'rotate-180'"
                />
              </button>
              <div v-show="openGroup === item.label" class="ms-3 border-s border-border ps-2">
                <NuxtLink
                  v-for="child in item.children"
                  :key="child.to"
                  :to="child.to"
                  class="block rounded-lg px-3 py-2.5 text-sm text-fg-muted transition hover:bg-surface-muted"
                  :class="isActive(child.to) && 'font-bold text-primary-deep'"
                  @click="drawer = false"
                >
                  {{ child.label }}
                </NuxtLink>
              </div>
            </div>

            <!-- Plain link -->
            <NuxtLink
              v-else
              :to="item.to"
              class="block rounded-lg px-3 py-3 text-fg transition hover:bg-surface-muted"
              :class="isActive(item.to) && 'bg-primary/10 font-bold text-primary-deep'"
              @click="drawer = false"
            >
              {{ item.label }}
            </NuxtLink>
          </template>
        </nav>

        <div class="flex flex-col gap-2 border-t border-border p-4">
          <template v-if="isAuthenticated">
            <div class="mb-1 flex items-center gap-3 rounded-surface bg-surface-muted p-3">
              <img
                :src="user?.image || DEFAULT_AVATAR"
                alt=""
                class="h-10 w-10 rounded-full object-cover"
              />
              <span class="truncate font-semibold text-fg">{{ user?.name }}</span>
            </div>
            <NuxtLink
              v-for="link in accountLinks"
              :key="link.to"
              :to="link.to"
              class="flex items-center gap-2 rounded-control px-3 py-2.5 text-fg transition hover:bg-surface-muted"
              :class="isActive(link.to) && 'bg-primary/10 font-bold text-primary-deep'"
              @click="drawer = false"
            >
              <AppIcon :path="link.icon" :size="18" />
              {{ link.label }}
            </NuxtLink>
            <button
              type="button"
              class="flex items-center justify-center gap-2 rounded-control border border-danger py-2.5 text-danger-deep transition hover:bg-danger/10"
              @click="logout"
            >
              <AppIcon :path="mdiLogout" :size="18" />
              {{ t("actions.logout") }}
            </button>
          </template>
          <template v-else>
            <NuxtLink
              :to="localePath('/register')"
              class="rounded-control bg-primary-fill py-2.5 text-center font-medium text-white transition hover:bg-primary-fill-hover"
              @click="drawer = false"
            >
              {{ t("actions.register") }}
            </NuxtLink>
            <NuxtLink
              :to="localePath('/login')"
              class="rounded-control border border-primary py-2.5 text-center text-primary-deep transition hover:bg-primary/10"
              @click="drawer = false"
            >
              {{ t("actions.login") }}
            </NuxtLink>
          </template>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import {
  mdiChevronDown,
  mdiMagnify,
  mdiMenu,
  mdiClose,
  mdiLogout,
  mdiAccountCircleOutline,
  mdiViewDashboardOutline,
} from "@mdi/js";

const { t } = useI18n();
const localePath = useLocalePath();
const route = useRoute();
const { isAuthenticated, user, fetchUser, logout: doLogout } = useAuth();
const { isDark } = useTheme();

// Flat primary nav — every entry points at a real page. Surfaces the two
// high-intent action pages (plan / request) next to browsing and info.
const navItems = computed(() => [
  { label: t("nav.home"), to: localePath("/") },
  { label: t("nav.tours"), to: localePath("/tours") },
  { label: t("nav.plan"), to: localePath("/plan") },
  { label: t("nav.request"), to: localePath("/request") },
  { label: t("nav.about"), to: localePath("/about") },
  { label: t("nav.contact"), to: localePath("/contact") },
]);

// Links shown in the authenticated profile menu (desktop dropdown + mobile
// drawer). "My profile" → the account page; "Dashboard" → the workspace of the
// account's role (guide → /guide, company → /company). A visitor — including a
// guide whose application isn't approved yet — has no dashboard, so the link
// is hidden instead of bouncing to /profile (the profile page shows the
// application banner instead).
const DASHBOARD: Record<string, string> = { guide: "/guide", company: "/company" };
const accountLinks = computed(() => {
  const links = [{ label: t("actions.profile"), to: localePath("/profile"), icon: mdiAccountCircleOutline }];
  const home = user.value?.type ? DASHBOARD[user.value.type] : undefined;
  if (home) links.push({ label: t("actions.dashboard"), to: localePath(home), icon: mdiViewDashboardOutline });
  return links;
});

function isActive(to?: string) {
  return !!to && route.path === to;
}

// On the homepage the header floats transparently over the cinematic hero while
// the user is at the top; it turns solid once scrolled (or on any other page).
const isHome = computed(() => route.path === localePath("/"));
const overlay = computed(() => isHome.value && !scrolled.value);

// The wordmark is white over the transparent hero and on the dark-mode surface;
// it switches to the dark-on-light logo once the header is solid in light mode.
const useWhiteLogo = computed(() => overlay.value || isDark.value);

const DEFAULT_AVATAR =
  "data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20viewBox%3D%270%200%2024%2024%27%3E%3Ccircle%20cx%3D%2712%27%20cy%3D%2712%27%20r%3D%2712%27%20fill%3D%27%23e0e0e0%27%2F%3E%3Cpath%20fill%3D%27%23bdbdbd%27%20d%3D%27M12%2012c2.21%200%204-1.79%204-4s-1.79-4-4-4-4%201.79-4%204%201.79%204%204%204zm0%202c-2.67%200-8%201.34-8%204v2h16v-2c0-2.66-5.33-4-8-4z%27%2F%3E%3C%2Fsvg%3E";

// ── Mobile drawer ──────────────────────────────────────────────────────────
const drawer = shallowRef(false);
const openGroup = shallowRef<string | null>(null);

// Lock body scroll while the drawer is open, and always close it once the
// viewport grows to desktop.
watch(drawer, (open) => {
  if (import.meta.client) {
    document.body.style.overflow = open ? "hidden" : "";
  }
});
watch(() => route.fullPath, () => (drawer.value = false));

// ── Expanding search ─────────────────────────────────────────────────────────
const searchOpen = shallowRef(false);
const searchQuery = shallowRef("");
const searchRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);

function openSearch() {
  searchOpen.value = true;
  nextTick(() => searchInputRef.value?.focus());
}
function submitSearch() {
  const q = searchQuery.value.trim();
  searchOpen.value = false;
  navigateTo({ path: localePath("/tours"), query: q ? { search: q } : {} });
}

// ── Scroll-aware header (lift shadow off the top) ─────────────────────────────
const scrolled = shallowRef(false);

function onScroll() {
  scrolled.value = window.scrollY > 8;
}

function onClickOutsideSearch(e: MouseEvent) {
  if (searchOpen.value && searchRef.value && !searchRef.value.contains(e.target as Node)) {
    searchOpen.value = false;
  }
}

onMounted(() => {
  // The account isn't persisted across reloads; load it once (cached in
  // useAuth state) so the menu shows the name and the right dashboard link.
  if (isAuthenticated.value) fetchUser();
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("click", onClickOutsideSearch);
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  document.removeEventListener("click", onClickOutsideSearch);
  document.body.style.overflow = "";
});

function logout() {
  drawer.value = false;
  doLogout();
}
</script>
