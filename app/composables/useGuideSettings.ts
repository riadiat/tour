/**
 * Settings for the signed-in guide (`/guide/settings`): notification channels,
 * quiet hours, security, region and account switches.
 *
 *   GET/PUT tours/guide/settings          🔒 requested in BACKEND_REQUESTS.md #19,
 *                                           not live yet (answers 404)
 *   POST    user/auth/change-password     🔒 live
 *
 * Until the settings endpoint ships the page still renders (the switches start
 * from sensible defaults) but says so and doesn't offer to save. The mapper
 * also accepts the traveller shape `{ settings: [{ key, enabled }] }`, reading
 * `enabled` as the in-platform channel.
 */

type Raw = Record<string, unknown>;

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);

function bool(...values: unknown[]): boolean | null {
  for (const v of values) {
    if (typeof v === "boolean") return v;
    if (v === 1 || v === "1") return true;
    if (v === 0 || v === "0") return false;
  }
  return null;
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export const NOTIFY_CHANNELS = ["app", "sms", "email"] as const;
export type NotifyChannel = (typeof NOTIFY_CHANNELS)[number];

export const NOTIFY_KEYS = [
  "company_assignment",
  "client_request",
  "booking",
  "tour_reminder",
  "payout",
  "review",
  "marketing",
] as const;
export type NotifyKey = (typeof NOTIFY_KEYS)[number];

export type NotifyMatrix = Record<NotifyKey, Record<NotifyChannel, boolean>>;

export interface GuideSettings {
  notifications: NotifyMatrix;
  quietHours: boolean;
  twoFactor: boolean;
  /** `null` when the API doesn't say — the row is then hidden. */
  nafathLinked: boolean | null;
  pauseRequests: boolean;
  timezone: string;
  currency: string;
}

const on = (app: boolean, sms: boolean, email: boolean) => ({ app, sms, email });

/** Starting point before (or without) the API's answer. */
function defaults(): GuideSettings {
  return {
    notifications: {
      company_assignment: on(true, true, true),
      client_request: on(true, true, false),
      booking: on(true, true, true),
      tour_reminder: on(true, true, false),
      payout: on(true, false, true),
      review: on(true, false, false),
      marketing: on(false, false, false),
    },
    quietHours: true,
    twoFactor: false,
    nafathLinked: null,
    pauseRequests: false,
    timezone: "Asia/Riyadh",
    currency: "SAR",
  };
}

function mapSettings(raw: Raw | null): GuideSettings {
  const s = defaults();
  if (!raw) return s;

  const rows = Array.isArray(raw.notifications) ? raw.notifications : Array.isArray(raw.settings) ? raw.settings : [];
  for (const r of rows) {
    const row = obj(r);
    const key = str(row?.key) as NotifyKey;
    if (!row || !NOTIFY_KEYS.includes(key)) continue;
    const channels = obj(row.channels) ?? row;
    s.notifications[key] = {
      app: bool(channels.app, channels.platform, channels.in_app, row.enabled) ?? s.notifications[key].app,
      sms: bool(channels.sms) ?? s.notifications[key].sms,
      email: bool(channels.email, channels.mail) ?? s.notifications[key].email,
    };
  }

  s.quietHours = bool(raw.quiet_hours, obj(raw.quiet_hours)?.enabled) ?? s.quietHours;
  s.twoFactor = bool(raw.two_factor, raw.two_factor_enabled) ?? s.twoFactor;
  s.nafathLinked = bool(raw.nafath_linked, obj(raw.nafath)?.linked);
  s.pauseRequests = bool(raw.pause_requests, raw.requests_paused) ?? s.pauseRequests;
  s.timezone = str(raw.timezone) || s.timezone;
  s.currency = str(raw.currency) || s.currency;
  return s;
}

export function useGuideSettings() {
  const api = useApi();

  const request = useAsyncData("guide-settings", async () => {
    const res = await api<unknown>("tours/guide/settings");
    const root = obj(res);
    return (root && "data" in root ? obj(root.data) : root) ?? null;
  });

  const settings = computed(() => mapSettings(request.data.value ?? null));

  const statusCode = computed(() => (request.error.value as { statusCode?: number } | null)?.statusCode);

  const saving = ref(false);
  async function save(s: GuideSettings) {
    saving.value = true;
    try {
      await api("tours/guide/settings", {
        method: "PUT",
        body: {
          notifications: NOTIFY_KEYS.map((key) => ({ key, ...s.notifications[key] })),
          quiet_hours: s.quietHours,
          two_factor: s.twoFactor,
          pause_requests: s.pauseRequests,
          timezone: s.timezone,
          currency: s.currency,
        },
      });
      await request.refresh();
    } finally {
      saving.value = false;
    }
  }

  return {
    settings,
    pending: request.pending,
    /** True once the API answered with settings. */
    loaded: computed(() => !!request.data.value),
    /** The endpoint isn't live yet: show the page, don't offer to save. */
    unavailable: computed(() => statusCode.value === 404 || statusCode.value === 405),
    error: request.error,
    saving,
    save,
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
        body: { current_password: current, new_password: next, new_password_confirmation: next },
      });
    } finally {
      busy.value = false;
    }
  }

  return { busy, changePassword };
}
