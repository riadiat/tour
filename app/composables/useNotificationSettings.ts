import type { NotificationPref } from "~/composables/useProfile";

/**
 * The signed-in visitor's notification preferences (tours-website-frontend.md
 * §3.3), 🔒:
 *
 *   GET tours/my/notification-settings → rows { key, label | title, enabled, locked, … }
 *   PUT tours/my/notification-settings { settings: [{ key, enabled }] }
 *
 * `booking_payment` is `locked` (always on; the API ignores changes to it) and
 * unknown keys are ignored. Rows are read defensively (no live sample yet):
 * `data` may be the array itself or `{ settings: [...] }`.
 *
 * Nothing is invented: when the GET fails, `items` is empty and `loadFailed`
 * is true, and the card says the settings can't be loaded instead of showing
 * switches that save nothing.
 */
type Loose = Record<string, unknown>;

function rowsOf(payload: unknown): Loose[] {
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

function toPref(r: Loose): NotificationPref | null {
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

export function useNotificationSettings() {
  const api = useApi();
  const { locale } = useI18n();

  const { data, status, refresh } = useAsyncData<NotificationPref[] | null>(
    "my-notification-settings",
    async () => {
      try {
        const res = await api<{ data?: unknown }>("tours/my/notification-settings");
        return rowsOf(res?.data).map(toPref).filter((p): p is NotificationPref => !!p);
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
      await api("tours/my/notification-settings", {
        method: "PUT",
        body: { settings: [{ key, enabled }] },
      });
    } catch (err) {
      data.value = (data.value ?? []).map((p) => (p.id === key ? { ...p, enabled: previous } : p));
      throw err;
    }
  }

  return { items, loading, loadFailed, refresh, setEnabled };
}
