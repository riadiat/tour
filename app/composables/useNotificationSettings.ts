import type { NotificationPref } from "~/composables/useProfile";

/**
 * The signed-in visitor's notification preferences (tours-website-frontend.md
 * §3.3), 🔒:
 *
 *   GET tours/my/notification-settings → data: [{ key, label, title, channels, enabled, locked }]
 *   PUT tours/my/notification-settings { settings: [{ key, enabled }] } → the same array, saved
 *
 * Confirmed by the backend (reply 2026-12-09 §1): `data` is the array itself;
 * keys today are `booking_payment` (locked, always on), `trip_reminder`,
 * `custom_offers`, `new_tours`; `channels` is a display string ("إشعار + إيميل").
 * Unknown keys are ignored by the API.
 *
 * Nothing is invented: when the GET fails, `items` is empty and `loadFailed`
 * is true, and the card says the settings can't be loaded instead of showing
 * switches that save nothing.
 */
type Loose = Record<string, unknown>;

/** Rows of `data` (the array itself; `{ settings }` / `{ items }` tolerated). */
export function notificationRowsOf(payload: unknown): Loose[] {
  if (Array.isArray(payload)) return payload as Loose[];
  const inner = (payload as { settings?: unknown; items?: unknown } | null) ?? null;
  if (Array.isArray(inner?.settings)) return inner.settings as Loose[];
  if (Array.isArray(inner?.items)) return inner.items as Loose[];
  return [];
}

function text(...vals: unknown[]): string {
  for (const v of vals) {
    if (typeof v === "string" && v.trim()) return v;
    if (v && typeof v === "object") {
      const o = v as Loose;
      const s = text(o.label, o.name, o.title);
      if (s) return s;
    }
  }
  return "";
}

/** One API row → the toggle row the UI shows. Shared with the guide settings. */
export function toNotificationPref(r: Loose): NotificationPref | null {
  const key = String(r.key ?? r.id ?? "");
  if (!key) return null;
  const channels = Array.isArray(r.channels)
    ? (r.channels as unknown[]).map((c) => text(c) || String(c)).filter(Boolean).join(" + ")
    : text(r.channels);
  return {
    id: key,
    title: text(r.label, r.title, r.name) || key,
    meta: text(r.description, r.channels_label) || channels,
    enabled: r.enabled === true || r.enabled === 1 || r.enabled === "1",
    locked: r.locked === true || r.locked === 1 || key === "booking_payment",
  };
}

/**
 * `path` defaults to the traveller's endpoint; the company dashboard passes
 * `company/notification-settings`, an alias of it (company-cycle doc §6):
 * same rows, same account, so a change from either is the same setting.
 */
export function useNotificationSettings(path = "tours/my/notification-settings") {
  const api = useApi();
  const { locale } = useI18n();

  const { data, status, refresh } = useAsyncData<NotificationPref[] | null>(
    // One cache for both paths: they hold the same account settings.
    "my-notification-settings",
    async () => {
      try {
        const res = await api<{ data?: unknown }>(path);
        return notificationRowsOf(res?.data).map(toNotificationPref).filter((p): p is NotificationPref => !!p);
      } catch {
        return null;
      }
    },
    { watch: [locale], dedupe: "defer" }
  );

  const items = computed(() => data.value ?? []);
  const loadFailed = computed(() => status.value !== "pending" && data.value === null);
  const loading = computed(() => status.value === "pending" && !data.value);

  /**
   * Save one switch. Optimistic: the row flips at once and flips back (and
   * the call throws) when the API refuses. Sends only the changed key.
   */
  async function setEnabled(key: string, enabled: boolean) {
    const list = data.value;
    const row = list?.find((p) => p.id === key);
    if (!list || !row || row.locked) return;
    const previous = row.enabled;
    data.value = list.map((p) => (p.id === key ? { ...p, enabled } : p));
    try {
      const res = await api<{ data?: unknown }>(path, {
        method: "PUT",
        body: { settings: [{ key, enabled }] },
      });
      // The PUT answers with every row as saved: no second GET needed.
      const saved = notificationRowsOf(res?.data).map(toNotificationPref).filter((p): p is NotificationPref => !!p);
      if (saved.length) data.value = saved;
    } catch (err) {
      data.value = (data.value ?? []).map((p) => (p.id === key ? { ...p, enabled: previous } : p));
      throw err;
    }
  }

  return { items, loading, loadFailed, refresh, setEnabled };
}
