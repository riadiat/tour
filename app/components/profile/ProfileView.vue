<template>
  <div class="mx-auto max-w-container px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
    <!-- Sidebar leads the DOM so it sits on the start (right) edge on desktop
         and shows first when the columns stack on mobile. -->
    <div class="flex flex-col gap-6 lg:flex-row lg:items-start">
      <ProfileSidebar
        :user="profile.user"
        :nav="nav"
        class="lg:sticky lg:top-24 lg:self-start"
        @select="onNav"
      />

      <div ref="content" class="flex min-w-0 flex-1 scroll-mt-24 flex-col gap-6 lg:gap-7">
        <ProfileRegistrationBanner />

        <ProfileDetailsForm v-if="section === 'details'" @close="go(null)" />

        <ProfileCustomRequests
          v-else-if="section === 'requests'"
          :requests="profile.customRequests"
          :accept="acceptOffer"
        />

        <ProfileCustomTrips v-else-if="section === 'trips'" />

        <ProfileFavorites
          v-else-if="section === 'favorites'"
          :favorites="allFavorites ?? profile.favorites"
          :count="allFavorites?.length ?? profile.favoritesCount"
        />

        <ProfilePayments v-else-if="section === 'payments'" />

        <ProfileNotifications v-else-if="section === 'notifications'" />

        <ProfileSupport v-else-if="section === 'help'" />

        <!-- Default: the dashboard (= "حجوزاتي"). -->
        <template v-else>
          <ProfileHeader :name="greetingName" :full="isCompany" />
          <ProfileNextTrip v-if="profile.nextTrip" :trip="profile.nextTrip" />
          <ProfileStats :stats="profile.stats" />
          <ProfileBookings
            :tabs="profile.bookingTabs"
            :bookings="profile.bookings"
            @select="setTab"
          />
          <!-- Custom trips and favourites are for travellers, not company accounts. -->
          <ProfileCustomRequest v-if="!isCompany" :request="profile.customRequest" :accept="acceptOffer" />

          <div class="grid grid-cols-1 gap-6" :class="!isCompany && 'lg:grid-cols-2'">
            <ProfileNotifications />
            <ProfileFavorites
              v-if="!isCompany"
              :favorites="profile.favorites"
              :count="profile.favoritesCount"
              :view-all-to="sectionLink('favorites')"
            />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { Favorite, ProfileNavItem } from "~/composables/useProfile";

// Composition root for the account dashboard: sidebar + content column. Each
// sidebar entry is a section in the URL (`/profile?section=payments`), so it
// can be deep-linked, survives a refresh and works with back/forward; no
// `section` is the dashboard ("حجوزاتي").
const SECTIONS = ["requests", "trips", "favorites", "payments", "notifications", "help", "details"] as const;
type Section = (typeof SECTIONS)[number];

const { profile, setTab, acceptOffer } = useProfile();
const { user, setUser, logout } = useAuth();
const { t, locale } = useI18n();
const route = useRoute();
const api = useApi();
const switchLocalePath = useSwitchLocalePath();

// A company account (approved, or still under review — it keeps `type:
// "visitor"` until then) gets no traveller-only sections or CTAs.
const companyRegistration = useCompanyRegistration();
const isCompany = computed(() => user.value?.type === "company" || companyRegistration.pending.value);
const VISITOR_ONLY: readonly string[] = ["requests", "trips", "favorites"];
/** Companies are greeted by their full trade name, not its first word. */
const greetingName = computed(() =>
  isCompany.value ? companyRegistration.tradeName.value || profile.value.user.name : profile.value.user.name
);

const section = computed<Section | null>(() => {
  const q = route.query.section;
  if (typeof q !== "string" || !(SECTIONS as readonly string[]).includes(q)) return null;
  return isCompany.value && VISITOR_ONLY.includes(q) ? null : (q as Section);
});

/** Same page, other section; keeps any other query params. */
function sectionLink(value: Section | null): RouteLocationRaw {
  const query = { ...route.query };
  if (value) query.section = value;
  else delete query.section;
  return { query };
}

const { count: supportUnread } = useSupportUnread();

const nav = computed<ProfileNavItem[]>(() =>
  profile.value.nav.filter((item) => !(isCompany.value && VISITOR_ONLY.includes(item.key ?? ""))).map((item) => {
    const isSection = item.key === "bookings" || (SECTIONS as readonly string[]).includes(item.key ?? "");
    if (!isSection) return { ...item, active: false };
    const value = item.key === "bookings" ? null : (item.key as Section);
    // Help: unread support replies (tours/support/unread-count).
    const badge = item.key === "help" ? (supportUnread.value ? String(supportUnread.value) : undefined) : item.badge;
    return { ...item, badge, to: sectionLink(value), active: section.value === value };
  })
);

function go(value: Section | null) {
  return navigateTo(sectionLink(value), { replace: true });
}

// Bring the newly opened section into view (on mobile the sidebar sits above it).
const content = ref<HTMLElement | null>(null);
watch(section, () => {
  if (import.meta.client) content.value?.scrollIntoView({ behavior: "smooth", block: "start" });
});

// The favorites section lists them all (GET tours/my/favorites); the
// dashboard card shows the dashboard's first three.
const { list: listFavorites } = useFavorites();
const { sar } = useMoney();
const { data: allFavorites } = useAsyncData<Favorite[] | null>(
  "my-favorites-all",
  async () => {
    if (section.value !== "favorites") return null;
    try {
      const res = await listFavorites({ per_page: 50 });
      const rows = (Array.isArray(res?.data) ? res.data : []) as Array<Record<string, unknown>>;
      return rows.map((f) => ({
        id: Number(f.id) || undefined,
        title: String(f.title ?? ""),
        image: String(f.image ?? ""),
        price: f.price != null && f.price !== "" ? t("profile.favorite_from", { price: sar(Number(f.price)) }) : "",
      }));
    } catch {
      return null;
    }
  },
  { watch: [section, locale] }
);

// Language: save the choice on the account (PUT user/me { locale }, which the
// backend also uses for its emails), then switch the URL (/… ⇄ /en/…). The
// save is best-effort: if it fails the page still switches (the new locale's
// page remounts, so an error message here would not survive the switch).
const switching = ref(false);
async function switchLanguage() {
  if (switching.value) return;
  switching.value = true;
  const next = locale.value === "ar" ? "en" : "ar";
  try {
    await api("user/me", { method: "PUT", body: { locale: next } });
    if (user.value) setUser({ ...user.value, locale: next });
  } catch {
    // Keep going: the URL carries the language either way.
  }
  await navigateTo(switchLocalePath(next));
  switching.value = false;
}

function onNav(item: ProfileNavItem) {
  if (item.key === "logout") return logout();
  if (item.key === "language") return switchLanguage();
}
</script>
