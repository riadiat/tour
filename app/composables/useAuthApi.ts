import type { FetchError } from "ofetch";
import type {
  AccountCreated,
  ApiResponse,
  AuthSession,
  CompanyAccountPayload,
  CompanyDetailsPayload,
  CompanyOptions,
  GuideAccountPayload,
  GuideOptions,
  GuideProfilePayload,
  IdOption,
  LoginPayload,
  RegistrationState,
  User,
  VerifyCodePayload,
  VerifyCodePhonePayload,
} from "~/types";

/** `data` of `POST user/auth/visitor/request-code` (same for every email). */
export interface VisitorCodeSent {
  type: "verify_code";
  verification_required: boolean;
  verification_channel: "email";
  email: string;
  /** Code lifetime in seconds (900). */
  expires_in: number;
}

/**
 * Every auth / registration endpoint from the Riadiat tours API in one place
 * (see Riadiat_Tours.postman_collection.json). Built on top of `useApi()`, so
 * it inherits the JSON Accept header, bearer token and x-localization header.
 *
 * Methods return the unwrapped `data` payload and throw ofetch `FetchError`s on
 * non-2xx responses — pages catch those and surface them with `parseAuthError`.
 */
export function useAuthApi() {
  const api = useApi();

  /**
   * Visitor sign-up / sign-in is passwordless: `POST user/auth/visitor/request-code
   * { email, name }` emails a 4-digit code that `verify-code` exchanges for a
   * token (backend reply, 2026-12-08 §1.1).
   */
  const visitorSignupAvailable: boolean = true;

  /** Pull the token + user out of a login/verify response whatever key it uses. */
  function normalizeSession(data: AuthSession): { token: string | null; user: User | null } {
    return {
      token: data.token ?? data.access_token ?? null,
      user: data.user ?? null,
    };
  }

  return {
    normalizeSession,

    /* ── Sign in ─────────────────────────────────────────────────────────── */
    /** POST user/auth/login — email + password, returns the bearer token. */
    async login(body: LoginPayload) {
      const res = await api<ApiResponse<AuthSession>>("user/auth/login", {
        method: "POST",
        body,
      });
      return res.data;
    },

    /* ── Generic account registration ────────────────────────────────────── */
    /**
     * POST user/auth/register. Server rules (QA reply §14): `phone` is digits
     * only (optional leading `+`), 7–15 digits, then the pattern for
     * `phone_code` (Saudi `966`: `5XXXXXXXX`, a leading `0` accepted); `name`
     * is 2–50 letters (Arabic/English), spaces and `' . -`. Malformed values
     * come back as `422 errors.phone` / `errors.name` — show `errors.<field>[0]`.
     */
    async register(body: {
      name: string;
      email: string;
      phone_code: string;
      phone: string;
      password: string;
      password_confirmation: string;
      user_type: string | number;
      user_subscription_id: number | string;
      iban?: string;
      bank_id?: number | string;
      fcm_token?: string | null;
    }) {
      const res = await api<ApiResponse<AccountCreated>>("user/auth/register", {
        method: "POST",
        body,
      });
      return res.data;
    },

    /* ── Email verification (guide/company sign-up) ──────────────────────── */
    /**
     * POST user/auth/verify-code — verifies the 4-digit email code. On success
     * `data.type === "verification_completed"` and `data.token` is present; a
     * wrong/expired code still returns 200 with `type === "invalid_verification_code"`.
     */
    async verifyCode(body: VerifyCodePayload) {
      const res = await api<ApiResponse<AuthSession>>("user/auth/verify-code", {
        method: "POST",
        body,
      });
      return res.data;
    },

    /** POST user/auth/verify-code-phone — phone channel (visitor), returns the token. */
    async verifyCodePhone(body: VerifyCodePhonePayload) {
      const res = await api<ApiResponse<AuthSession>>("user/auth/verify-code-phone", {
        method: "POST",
        body,
      });
      return res.data;
    },

    /* ── Visitor sign-up (email + name, no password) ─────────────────────── */
    visitorSignupAvailable,

    /**
     * POST user/auth/visitor/request-code { email, name } — passwordless
     * visitor sign-up AND sign-in. A new email gets a visitor account; an
     * existing one keeps its name; a disabled one gets nothing. The answer is
     * deliberately identical in every case (never tell the user whether the
     * email "exists"): `{ type: "verify_code", verification_channel: "email",
     * email, expires_in: 900 }`. Then `verify-code { email, pin_code }`.
     *   → 422 errors.{email,name} (name is 2–50 characters)
     *   → 429 3/min + 10/hour per email, 10/min per IP (Retry-After)
     */
    async requestVisitorCode(body: { email: string; name: string }) {
      if (!visitorSignupAvailable) throw new VisitorSignupUnavailableError();
      const res = await api<ApiResponse<VisitorCodeSent>>("user/auth/visitor/request-code", {
        method: "POST",
        body,
      });
      return res.data;
    },

    /**
     * Email-code SIGN-IN ("رمز تحقق على البريد الإلكتروني" on /login).
     *
     * There is no dedicated login-code endpoint, so this uses the visitor
     * request-code endpoint, the only one that emails a code to an ACTIVE
     * account (`resend-code` answers `success: false, type:
     * account_already_verified` and sends nothing). The backend requires a
     * `name` but keeps an existing account's name (backend reply 2026-12-08
     * §1.1), so `placeholderName` (e.g. "زائر") is only stored when the email
     * is new, which creates a visitor account the user can rename in "بياناتي".
     * Then `verifyCode({ email, pin_code })` returns the token.
     * See BACKEND_REQUESTS.md for the dedicated endpoint we asked for.
     */
    async requestLoginCode(email: string, placeholderName: string) {
      const res = await api<ApiResponse<VisitorCodeSent>>("user/auth/visitor/request-code", {
        method: "POST",
        body: { email, name: placeholderName },
      });
      return res.data;
    },

    /**
     * POST user/auth/resend-code — re-sends an ACTIVATION code (guide /
     * company sign-up before verification). For an already-active account it
     * answers 200 `success: false` (`account_already_verified`) and sends
     * nothing, which the API plugin turns into an `ApiFailureError`. Never use
     * it to sign in: see `requestLoginCode`.
     */
    async resendCode(body: { email?: string; phone?: string; phone_code?: string }) {
      return api<ApiResponse<unknown>>("user/auth/resend-code", { method: "POST", body });
    },

    /* ── Shared lookups ──────────────────────────────────────────────────── */
    // Both lists contain duplicates on the backend (e.g. السعودية / المملكة
    // العربية السعودية, مكة ×2, أبها / ابها — reported in BACKEND_REQUESTS.md),
    // so they are de-duplicated before reaching any dropdown.
    async countries() {
      const res = await api<ApiResponse<IdOption[]>>("user/countries");
      return dedupePlaces(res.data ?? []);
    },
    /** `keepIds`: ids already saved on the account win over their duplicates. */
    async cities(countryId: number, keepIds: Array<string | number> = []) {
      const res = await api<ApiResponse<IdOption[]>>("user/cities", {
        params: { country_id: countryId },
      });
      return dedupePlaces(res.data ?? [], keepIds);
    },

    /* ── Guide registration ──────────────────────────────────────────────── */
    /** Step 1 — create the guide account; sends a 4-digit code to the email. */
    async guideAccount(body: GuideAccountPayload) {
      const res = await api<ApiResponse<AccountCreated>>("guide-registration/account", {
        method: "POST",
        body,
      });
      return res.data;
    },
    async guideOptions() {
      const res = await api<ApiResponse<GuideOptions>>("guide-registration/options");
      return res.data;
    },
    /** Current user's guide application (pre-fills steps 2 & 3, feeds status screen). */
    async guideStatus() {
      const res = await api<ApiResponse<RegistrationState>>("guide-registration");
      return res.data;
    },
    /** Step 2 — professional profile. */
    async guideProfile(body: GuideProfilePayload) {
      const res = await api<ApiResponse<RegistrationState>>("guide-registration/profile", {
        method: "PUT",
        body,
      });
      return res.data;
    },
    /** Step 3 — verification + submit. Multipart because it carries files. */
    async guideVerification(body: FormData) {
      const res = await api<ApiResponse<RegistrationState>>("guide-registration/verification", {
        method: "POST",
        body,
      });
      return res.data;
    },

    /* ── Company registration ────────────────────────────────────────────── */
    /** Step 1 — create the company admin account; sends a code to the email. */
    async companyAccount(body: CompanyAccountPayload) {
      const res = await api<ApiResponse<AccountCreated>>("company-registration/account", {
        method: "POST",
        body,
      });
      return res.data;
    },
    async companyOptions() {
      const res = await api<ApiResponse<CompanyOptions>>("company-registration/options");
      return res.data;
    },
    async companyStatus() {
      const res = await api<ApiResponse<RegistrationState>>("company-registration");
      return res.data;
    },
    /** Step 2 — company details. */
    async companyDetails(body: CompanyDetailsPayload) {
      const res = await api<ApiResponse<RegistrationState>>("company-registration/company", {
        method: "PUT",
        body,
      });
      return res.data;
    },
    /** Step 3 — licenses + documents + submit. Multipart because it carries files. */
    async companyLicenses(body: FormData) {
      const res = await api<ApiResponse<RegistrationState>>("company-registration/licenses", {
        method: "POST",
        body,
      });
      return res.data;
    },
  };
}

/**
 * Comparison key for a place name: ignores Arabic diacritics/tatweel, the
 * alef / taa-marbuta / alef-maqsura spelling variants, case and spacing, plus
 * an official-title prefix ("المملكة العربية السعودية" ≡ "السعودية").
 */
export function placeKey(name: string): string {
  return name
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim()
    .replace(/^(المملكه العربيه|المملكه|دوله|جمهوريه|سلطنه)\s+/, "")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/**
 * Drop duplicate places (same id, or same `placeKey`). An id in `keepIds` wins
 * (a value already saved on the account must stay selectable); otherwise the
 * older record (lower id) wins — in the live data that is the one that carries
 * the cities (e.g. الكويت 258 has 71 cities, its duplicate 284 has none).
 * The list keeps its original order.
 */
export function dedupePlaces<T extends { id: number | string; name: string }>(
  list: T[],
  keepIds: Array<string | number> = []
): T[] {
  const keep = new Set(keepIds.filter((v) => v !== "" && v != null).map(String));
  const byKey = new Map<string, T>();
  for (const item of list) {
    const key = placeKey(item.name ?? "") || `#${item.id}`;
    const current = byKey.get(key);
    if (!current) {
      byKey.set(key, item);
      continue;
    }
    const currentKept = keep.has(String(current.id));
    const itemKept = keep.has(String(item.id));
    const itemOlder = Number(item.id) < Number(current.id);
    if ((itemKept && !currentKept) || (itemKept === currentKept && itemOlder)) byKey.set(key, item);
  }
  const winners = new Set(byKey.values());
  return list.filter((item) => winners.has(item));
}

/** Thrown by `requestVisitorCode` when visitor sign-up is switched off. */
export class VisitorSignupUnavailableError extends Error {
  constructor() {
    super("visitor_signup_unavailable");
  }
}

/** Seconds from a 429's `Retry-After` header, or null when absent/unparseable. */
export function retryAfterSeconds(err: unknown): number | null {
  const raw = (err as FetchError)?.response?.headers?.get("retry-after");
  const n = raw ? Number.parseInt(raw, 10) : Number.NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * A localized "too many attempts" message for a 429 (login, OTP, password
 * reset, contact, newsletter…), or null for any other error. The API's own
 * 429 body is Arabic only, so the text comes from i18n with the
 * `Retry-After` seconds when present.
 */
export function rateLimitMessage(err: unknown, t: (key: string, params?: Record<string, unknown>) => string): string | null {
  const e = err as FetchError;
  if ((e?.status ?? e?.statusCode) !== 429) return null;
  const seconds = retryAfterSeconds(err);
  return seconds ? t("errors.rate_limited_wait", { seconds }) : t("errors.rate_limited");
}

/** Field-level validation errors keyed by field name (Laravel `errors` bag). */
export type FieldErrors = Record<string, string>;

/**
 * Normalize an ofetch error from the API into a user-facing message, the
 * machine `reason` (e.g. `not_enough_seats`, `invalid_coupon`) and a flattened
 * map of field errors. Pages decide how to render each piece.
 */
export function parseAuthError(err: unknown): {
  status: number;
  message: string | null;
  reason: string | null;
  fields: FieldErrors;
} {
  const e = err as FetchError<{
    message?: string;
    errors?: Record<string, string[] | string>;
    data?: { reason?: string };
  }>;
  const body = e?.data;
  const fields: FieldErrors = {};
  if (body?.errors) {
    for (const [key, val] of Object.entries(body.errors)) {
      fields[key] = Array.isArray(val) ? (val[0] ?? "") : String(val);
    }
  }
  return {
    status: e?.status ?? e?.statusCode ?? 0,
    message: body?.message ?? null,
    reason: body?.data?.reason ?? null,
    fields,
  };
}
