import type { BadgeTone } from "~/types/company";

/**
 * Licence renewal for a guide or a company (offer cycle 2026-12-10 §6).
 *
 *   GET  tours/guide/license | company/license 🔒
 *     { license { number, expires_at, status { value: valid|expiring|expired|unknown, label }, days_left },
 *       renewal { id, license_number, expires_at, status { value: pending|approved|rejected, label },
 *                 rejection_reason } | null,
 *       can_submit }
 *   POST (same path), multipart: license_number · expires_at (Y-m-d) · file (PDF/JPG/PNG ≤ 5MB)
 *     409 `renewal_pending` while one is under review; 422 field errors.
 *
 * The current licence stays in force until the admin approves the new one;
 * `tour_license_renewal` is pushed when the request is reviewed. An expired
 * licence blocks sending offers (403 `license_expired`).
 */
export type LicenseScope = "guide" | "company";
export type LicenseState = "valid" | "expiring" | "expired" | "unknown";
export type RenewalState = "pending" | "approved" | "rejected";

export interface LicenseView {
  number: string;
  expiresAt: string;
  state: LicenseState;
  label: string;
  tone: BadgeTone;
  daysLeft: number | null;
}

export interface RenewalView {
  id: string;
  number: string;
  expiresAt: string;
  state: RenewalState | string;
  label: string;
  tone: BadgeTone;
  rejectionReason: string;
}

export interface LicenseRenewalPayload {
  license_number: string;
  expires_at: string;
  file: File;
}

/** Biggest renewal document the API takes. */
export const LICENSE_FILE_MAX = 5 * 1024 * 1024;
export const LICENSE_FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";

const LICENSE_TONE: Record<string, BadgeTone> = {
  valid: "success",
  expiring: "warning",
  expired: "danger",
  unknown: "neutral",
};
const RENEWAL_TONE: Record<string, BadgeTone> = {
  pending: "info",
  approved: "success",
  rejected: "danger",
};

export function useProviderLicense(scope: LicenseScope) {
  const api = useApi();
  const { t, locale } = useI18n();
  const path = scope === "guide" ? "tours/guide/license" : "company/license";

  const request = useAsyncData(`license-${scope}`, () => api<unknown>(path), {
    server: false,
    dedupe: "defer",
  });

  const day = (v: string) =>
    v ? formatDisplayDate(v, locale.value, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" }) : "";

  const root = computed(() => {
    const r = rawObj(request.data.value);
    return rawObj(r?.data) ?? r;
  });

  const license = computed<LicenseView | null>(() => {
    const l = rawObj(root.value?.license);
    if (!l) return null;
    const [code, label] = rawCode(l.status);
    const state = (code in LICENSE_TONE ? code : "unknown") as LicenseState;
    return {
      number: rawStr(l.number, l.license_number),
      expiresAt: day(rawStr(l.expires_at)),
      state,
      label: label || t(`license.state.${state}`),
      tone: LICENSE_TONE[state] ?? "neutral",
      daysLeft: rawNum(l.days_left),
    };
  });

  const renewal = computed<RenewalView | null>(() => {
    const r = rawObj(root.value?.renewal);
    if (!r) return null;
    const [code, label] = rawCode(r.status);
    return {
      id: rawStr(r.id),
      number: rawStr(r.license_number, r.number),
      expiresAt: day(rawStr(r.expires_at)),
      state: code,
      label: label || (code in RENEWAL_TONE ? t(`license.renewal_state.${code}`) : ""),
      tone: RENEWAL_TONE[code] ?? "neutral",
      rejectionReason: rawStr(r.rejection_reason),
    };
  });

  /** The API decides; without an answer, a pending renewal blocks a second one. */
  const canSubmit = computed(() => {
    const c = root.value?.can_submit;
    return typeof c === "boolean" ? c : renewal.value?.state !== "pending";
  });

  const status = computed(() => rawStatus(request.error.value));

  const submitting = ref(false);
  async function submit(p: LicenseRenewalPayload) {
    const body = new FormData();
    body.append("license_number", p.license_number.trim());
    body.append("expires_at", p.expires_at);
    body.append("file", p.file);
    submitting.value = true;
    try {
      const res = await api<unknown>(path, { method: "POST", body });
      // The reply carries the new state when it's the GET shape; re-read otherwise.
      const d = rawObj(rawObj(res)?.data) ?? rawObj(res);
      if (d && ("renewal" in d || "license" in d)) request.data.value = res;
      else await request.refresh();
    } finally {
      submitting.value = false;
    }
  }

  return {
    license,
    renewal,
    canSubmit,
    submit,
    submitting,
    pending: request.pending,
    error: request.error,
    /** Endpoint not deployed yet (404/405): renewal stays with support. */
    unavailable: computed(() => status.value === 404 || status.value === 405),
    refresh: request.refresh,
  };
}
