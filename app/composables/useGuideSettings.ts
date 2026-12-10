/**
 * Settings for the signed-in guide (`/guide/settings`).
 *
 *   GET/PUT tours/guide/settings  🔒 (backend reply 2026-12-09 §5.1) →
 *     { is_available, locale, notifications[] }
 *     `notifications` rows are the traveller's (§1): { key, label, title,
 *     channels, enabled, locked }. PUT takes any part of the object and
 *     answers with the settings as saved.
 *   POST    user/auth/change-password 🔒 { old_password, new_password, new_password_confirmation }
 */
import type { NotificationPref } from "~/composables/useProfile";
import { notificationRowsOf, toNotificationPref } from "~/composables/useNotificationSettings";

type Raw = Record<string, unknown>;

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);

export interface GuideSettings {
  /** Taking private requests / assignments (off = paused). */
  isAvailable: boolean;
  /** Saved interface language (also used for messages and emails): "ar" | "en". */
  locale: string;
  notifications: NotificationPref[];
}

function mapSettings(raw: Raw | null): GuideSettings {
  return {
    isAvailable: raw?.is_available == null ? true : raw.is_available === true || raw.is_available === 1 || raw.is_available === "1",
    locale: typeof raw?.locale === "string" && raw.locale ? raw.locale : "ar",
    notifications: notificationRowsOf(raw?.notifications)
      .map(toNotificationPref)
      .filter((p): p is NotificationPref => !!p),
  };
}

const unwrap = (res: unknown): Raw | null => {
  const root = obj(res);
  return (root && "data" in root ? obj(root.data) : root) ?? null;
};

export function useGuideSettings() {
  const api = useApi();
  const { locale } = useI18n();

  // Shared by the guide layout (saved interface language) and the settings
  // page: "defer" keeps it to one request per load. The reactive key already
  // refetches on a locale change (the notification labels are localized).
  const request = useAsyncData(
    () => `guide-settings-${locale.value}`,
    async () => unwrap(await api<unknown>("tours/guide/settings")),
    { dedupe: "defer" }
  );

  const settings = computed(() => mapSettings(request.data.value ?? null));

  /** The saved interface language, only when the API sent a supported one. */
  const savedLocale = computed<"ar" | "en" | null>(() => {
    const l = request.data.value?.locale;
    return l === "ar" || l === "en" ? l : null;
  });

  const saving = ref(false);
  async function save(s: GuideSettings) {
    saving.value = true;
    try {
      const res = await api<unknown>("tours/guide/settings", {
        method: "PUT",
        body: {
          is_available: s.isAvailable,
          // `locale` is the interface language: the one on screen is the
          // choice (a just-switched language may not be refetched yet).
          locale: locale.value === "en" ? "en" : "ar",
          // Locked rows (booking / payment) can't change: leave them out.
          notifications: s.notifications.filter((n) => !n.locked).map((n) => ({ key: n.id, enabled: n.enabled })),
        },
      });
      const saved = unwrap(res);
      if (saved) request.data.value = saved;
      else await request.refresh();
      // The dashboard (kept alive by the layout) shows `is_available`.
      await refreshGuideDashboard().catch(() => {});
    } finally {
      saving.value = false;
    }
  }

  /**
   * Store the interface language on the account (`PUT { locale }` alone; the
   * rest of the form is untouched). The caller switches the route at once and
   * doesn't wait for this. Afterwards the copies cached for the other language
   * are dropped and the current one refetched, so they show the saved value.
   */
  async function saveLocale(code: "ar" | "en") {
    await api<unknown>("tours/guide/settings", { method: "PUT", body: { locale: code } });
    const current = `guide-settings-${locale.value}`;
    clearNuxtData((key) => key.startsWith("guide-settings-") && key !== current);
    await refreshNuxtData(current);
  }

  return {
    settings,
    pending: request.pending,
    /** True once the API answered with settings. */
    loaded: computed(() => !!request.data.value),
    error: request.error,
    refresh: request.refresh,
    /** Resolves once the settings request settled (for the layout's SSR check). */
    ready: Promise.resolve(request).then(() => undefined),
    savedLocale,
    saving,
    save,
    saveLocale,
  };
}

/** `POST user/auth/change-password` — used by the settings security card. */
export function useChangePassword() {
  const api = useApi();
  const busy = ref(false);

  async function changePassword(current: string, next: string) {
    busy.value = true;
    try {
      await api("user/auth/change-password", {
        method: "POST",
        // The backend validates `old_password` (422 "The old password field is required" otherwise).
        body: { old_password: current, new_password: next, new_password_confirmation: next },
      });
    } finally {
      busy.value = false;
    }
  }

  return { busy, changePassword };
}
