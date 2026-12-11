/**
 * The signed-in account's notification feed (dashboard header bell).
 *
 *   GET  user/notifications            🔒 → { success, unread_count, data[] }
 *        data[] { id, title, message, section, type, target_id, data,
 *                 is_read, created_at "Y-m-d H:i:s" } — newest first, 20 a page.
 *        Support-ticket ones (`type: "support_ticket"`) also carry `ticket_id`.
 *   POST user/notifications/{id}/read  🔒 mark one as read
 *   POST user/notifications/read-all   🔒 mark all as read
 *
 * Shared by every component that shows the bell, so one request per page load
 * (`dedupe: "defer"`, see the shared-asyncData note). Client-only and lazy: the
 * header renders at once and the dot appears when the count is known — never
 * before, so no "unread" dot is shown without data.
 */
type Raw = Record<string, unknown>;

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);
const str = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  /** ISO-ish `Y-m-d H:i:s`, or "" when the API sent none. */
  createdAt: string;
  /** Support ticket to open (`?thread=`), or "" for other notifications. */
  ticketId: string;
  /** Push `type` (`tour_custom_booking`, `tour_trip_offer_declined`, …). */
  type: string;
  /** `extra.code` of a custom-booking notification. */
  code: string;
}

function listOf(res: unknown): Raw[] {
  const root = obj(res);
  const data = root && "data" in root ? root.data : res;
  if (Array.isArray(data)) return data.filter((x): x is Raw => !!obj(x));
  // A paginated resource nests the rows one level deeper.
  const inner = obj(data)?.data;
  return Array.isArray(inner) ? inner.filter((x): x is Raw => !!obj(x)) : [];
}

function toNotification(raw: Raw): AppNotification | null {
  const id = str(raw.id);
  if (!id) return null;
  return {
    id,
    title: str(raw.title),
    message: str(raw.message ?? raw.body),
    read: raw.is_read === true || raw.is_read === 1 || raw.is_read === "1" || !!raw.read_at,
    createdAt: str(raw.created_at),
    ticketId: str(raw.ticket_id) || str((raw.data as Raw | null)?.ticket_id) ||
      (str(raw.type) === "support_ticket" ? str(raw.target_id) : ""),
    type: str(raw.type),
    code: str((raw.data as Raw | null)?.code) || str((raw.extra as Raw | null)?.code),
  };
}

export function useNotifications() {
  const api = useApi();
  const { locale } = useI18n();

  const request = useAsyncData(
    () => `user-notifications-${locale.value}`,
    () => api<unknown>("user/notifications"),
    { server: false, lazy: true, dedupe: "defer" }
  );

  /** Ids marked read in this session, so the list updates before a refetch. */
  const readLocally = useState<string[]>("notifications.readLocally", () => []);
  const allReadLocally = useState<boolean>("notifications.allReadLocally", () => false);

  const items = computed<AppNotification[]>(() =>
    listOf(request.data.value)
      .map(toNotification)
      .filter((n): n is AppNotification => !!n)
      .map((n) => (allReadLocally.value || readLocally.value.includes(n.id) ? { ...n, read: true } : n))
  );

  /** `null` until the API answered: the bell shows no dot without data. */
  const unreadCount = computed<number | null>(() => {
    if (request.data.value == null) return null;
    if (allReadLocally.value) return 0;
    const raw = obj(request.data.value)?.unread_count;
    const fromApi = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() ? Number(raw) : NaN;
    if (Number.isFinite(fromApi)) {
      // Subtract the ones read here since the last fetch.
      const readHere = listOf(request.data.value)
        .map(toNotification)
        .filter((n) => n && !n.read && readLocally.value.includes(n.id)).length;
      return Math.max(0, fromApi - readHere);
    }
    return items.value.filter((n) => !n.read).length;
  });

  async function markRead(id: string) {
    if (readLocally.value.includes(id)) return;
    readLocally.value = [...readLocally.value, id];
    try {
      await api(`user/notifications/${encodeURIComponent(id)}/read`, { method: "POST" });
    } catch {
      readLocally.value = readLocally.value.filter((x) => x !== id);
    }
  }

  async function markAllRead() {
    allReadLocally.value = true;
    try {
      await api("user/notifications/read-all", { method: "POST" });
    } catch {
      allReadLocally.value = false;
      return;
    }
    await reload();
  }

  /** Refetch (the panel calls it when it opens) and drop the local overlays. */
  async function reload() {
    await request.refresh();
    if (!request.error.value) {
      readLocally.value = [];
      allReadLocally.value = false;
    }
  }

  return {
    items,
    unreadCount,
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    reload,
    markRead,
    markAllRead,
  };
}
