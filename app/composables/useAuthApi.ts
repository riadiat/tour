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
     * POST user/auth/register. Verified against the live API, this endpoint
     * requires the FULL provider-style field set — not a phone-only visitor
     * signup: `name, email, phone_code, phone, password, user_type,
     * user_subscription_id, iban, bank_id` (user_type is an enum, and
     * iban/bank_id/user_subscription_id are required for every user_type).
     *
     * The visitor booking screen (phone + name only) cannot satisfy this, so it
     * is intentionally NOT wired to this method — see the note in visitor.vue.
     */
    async register(body: {
      name: string;
      email: string;
      phone_code: string;
      phone: string;
      password: string;
      user_type: string;
      user_subscription_id: number | string;
      iban: string;
      bank_id: number | string;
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

    /** POST user/auth/resend-code — re-sends the email/phone code. */
    async resendCode(body: { email?: string; phone?: string; phone_code?: string }) {
      return api<ApiResponse<unknown>>("user/auth/resend-code", { method: "POST", body });
    },

    /* ── Shared lookups ──────────────────────────────────────────────────── */
    async countries() {
      const res = await api<ApiResponse<IdOption[]>>("user/countries");
      return res.data ?? [];
    },
    async cities(countryId: number) {
      const res = await api<ApiResponse<IdOption[]>>("user/cities", {
        params: { country_id: countryId },
      });
      return res.data ?? [];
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
