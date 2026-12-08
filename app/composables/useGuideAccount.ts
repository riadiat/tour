/**
 * "My account & public profile" for the signed-in guide (`/guide/account`).
 *
 *   GET  tours/guide/account                 🔒 the guide's own profile + licence
 *   POST tours/guide/account                 🔒 multipart edit (requested in
 *                                              BACKEND_REQUESTS.md "Edit profile",
 *                                              not live yet: answers 404/405)
 *   GET  guide-registration/options             specialty / language / experience lists
 *
 * The account response isn't documented beyond `rating` and `reviews` (both
 * always `null` today, BACKEND_REQUESTS.md #8), so the mapper accepts the usual
 * spellings and leaves out whatever is missing. Nothing is filled with sample
 * values: a missing field hides its element.
 */
import type { BadgeTone } from "~/types/company";
import type { GuideOptions, Option } from "~/types";

type Raw = Record<string, unknown>;

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);

function str(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
}

function num(...values: unknown[]): number | null {
  for (const v of values) {
    const n = typeof v === "string" && v.trim() ? Number(v.replace(/,/g, "")) : v;
    if (typeof n === "number" && Number.isFinite(n)) return n;
  }
  return null;
}

function bool(...values: unknown[]): boolean | null {
  for (const v of values) {
    if (typeof v === "boolean") return v;
    if (v === 1 || v === "1") return true;
    if (v === 0 || v === "0") return false;
  }
  return null;
}

/** `{ value, label }` or a bare string → `[value, label]`. */
function codeOf(v: unknown): [string, string] {
  const o = obj(v);
  if (o) return [str(o.value, o.key, o.code, o.slug, o.id), str(o.label, o.name, o.title)];
  const s = str(v);
  return [s, s];
}

/** `[{ value, label }]` or `["ar", …]` → options. */
function optionsOf(v: unknown): Option[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => codeOf(x)).filter(([value]) => value).map(([value, label]) => ({ value, label: label || value }));
}

export type GuideDocStatus = "verified" | "pending" | "expiring" | "expired" | "rejected" | "unknown";

export interface GuideDocument {
  title: string;
  /** "No. TG-123 · valid until 14 Aug 2027". */
  meta: string;
  status: GuideDocStatus;
  statusLabel: string;
  url: string;
}

export interface GuideAccount {
  /** Public guide id (`tours/guides/{id}`); empty until BACKEND_REQUESTS.md #7. */
  publicId: string;
  name: string;
  displayName: string;
  email: string;
  phone: string;
  photo: string;
  headline: string;
  city: string;
  cityId: string;
  countryId: string;
  experience: string;
  experienceLabel: string;
  years: number | null;
  tours: number | null;
  rating: number | null;
  bio: string;
  female: boolean;
  specialties: string[];
  languages: string[];
  /** Option lists the API sent with the account (merged with registration options). */
  specialtyOptions: Option[];
  languageOptions: Option[];
  licence: GuideDocument | null;
  certificates: GuideDocument[];
  visibility: GuideVisibility;
}

export interface GuideVisibility {
  searchable: boolean;
  clientRequests: boolean;
  companyAssignments: boolean;
  showPhone: boolean;
}

export interface GuideAccountPayload {
  name: string;
  display_name: string;
  email: string;
  phone: string;
  city_id: string;
  experience_range: string;
  bio: string;
  specialties: string[];
  languages: string[];
  visibility: GuideVisibility;
  /** New photo, `null` to remove it, `undefined` to keep it. */
  image?: File | null;
}

export function guideDocTone(status: GuideDocStatus): BadgeTone {
  return ({ verified: "success", pending: "info", expiring: "warning", expired: "danger", rejected: "danger", unknown: "neutral" } as const)[status];
}

const VERIFIED = ["verified", "approved", "active", "valid"];
const PENDING = ["pending", "under_review", "in_review", "submitted"];
const EXPIRED = ["expired"];
const REJECTED = ["rejected", "declined", "invalid"];

/** Expiring within 90 days reads "expiring soon". */
const SOON_MS = 90 * 24 * 60 * 60 * 1000;

export function useGuideAccount() {
  const api = useApi();
  const authApi = useAuthApi();
  const { t, locale } = useI18n();

  const request = useAsyncData(
    () => `guide-account-${locale.value}`,
    async () => {
      const res = await api<unknown>("tours/guide/account");
      const root = obj(res);
      return (root && "data" in root ? obj(root.data) : root) ?? null;
    },
    { watch: [locale] }
  );

  // Lists are secondary: without them only the selected chips show.
  const options = useAsyncData(
    () => `guide-options-${locale.value}`,
    () => authApi.guideOptions().catch(() => null) as Promise<GuideOptions | null>,
    { watch: [locale] }
  );

  const fmtDate = (value: string) =>
    formatDisplayDate(value, locale.value, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" });

  function docOf(raw: Raw, fallbackTitle: string): GuideDocument {
    const [code, label] = codeOf(raw.status);
    const expires = str(raw.expires_at, raw.expiry_date, raw.expires_on, raw.valid_until);
    const expiresAt = expires ? new Date(expires).getTime() : NaN;

    let status: GuideDocStatus = "unknown";
    if (VERIFIED.includes(code.toLowerCase())) status = "verified";
    else if (PENDING.includes(code.toLowerCase())) status = "pending";
    else if (EXPIRED.includes(code.toLowerCase())) status = "expired";
    else if (REJECTED.includes(code.toLowerCase())) status = "rejected";
    if (!Number.isNaN(expiresAt)) {
      if (expiresAt < Date.now()) status = "expired";
      else if (status !== "pending" && status !== "rejected" && expiresAt - Date.now() < SOON_MS) status = "expiring";
    }

    const number = str(raw.number, raw.license_number, raw.licence_number);
    const date = expires && !Number.isNaN(expiresAt) ? fmtDate(expires) : "";
    const meta = [
      number ? t("guide.account.licence.number", { n: number }) : "",
      date ? t(status === "verified" ? "guide.account.licence.valid_until" : "guide.account.licence.expires", { date }) : "",
    ].filter(Boolean).join(" · ");

    // A known state the API didn't label gets our own wording.
    const ownLabel = status === "unknown" ? "" : t(`guide.account.licence.status.${status}`);
    return {
      title: str(raw.title, raw.name, raw.type_label) || fallbackTitle,
      meta,
      status,
      statusLabel: status === "expiring" || status === "expired" ? ownLabel : label || ownLabel,
      url: str(raw.document_url, raw.file_url, raw.url, raw.file),
    };
  }

  const account = computed<GuideAccount | null>(() => {
    const a = request.data.value;
    if (!a) return null;
    const user = obj(a.user) ?? {};
    const city = obj(a.city);
    const country = obj(a.country);
    const settings = obj(a.settings) ?? obj(a.visibility) ?? obj(a.preferences) ?? {};
    const [expCode, expLabel] = codeOf(a.experience_range ?? a.experience);
    const licenceRaw = obj(a.license) ?? obj(a.licence);
    const certs = [a.certificates, a.documents].find(Array.isArray) as unknown[] | undefined;
    const specialties = optionsOf(a.specialties);
    const languages = optionsOf(a.languages);
    const phone = str(a.phone, user.phone);
    const phoneCode = str(a.phone_code, user.phone_code);

    return {
      publicId: str(a.guide_id, a.public_id, a.id),
      name: str(a.name, a.full_name, user.name),
      displayName: str(a.display_name, a.public_name, a.name, user.name),
      email: str(a.email, user.email),
      phone: phone && phoneCode && !phone.startsWith("0") && !phone.startsWith("+") ? `+${phoneCode.replace(/^\+/, "")} ${phone}` : phone,
      photo: str(a.photo, a.image, a.avatar, user.image),
      headline: str(a.headline, a.title),
      city: str(city?.name, a.city_name, typeof a.city === "string" ? a.city : ""),
      cityId: str(city?.id, a.city_id),
      countryId: str(country?.id, a.country_id, city?.country_id),
      experience: expCode,
      experienceLabel: str(a.experience_label) || expLabel,
      years: num(a.experience_years, a.years_of_experience, a.years),
      tours: num(a.tours_count, a.completed_tours, a.tours),
      rating: num(a.rating, a.average_rating),
      bio: str(a.bio, a.about),
      female: !!bool(a.is_female, a.female),
      specialties: specialties.map((o) => o.value),
      languages: languages.map((o) => o.value),
      specialtyOptions: specialties,
      languageOptions: languages,
      licence: licenceRaw ? docOf(licenceRaw, t("guide.account.licence.default_title")) : null,
      certificates: (certs ?? []).map(obj).filter((c): c is Raw => !!c).map((c) => docOf(c, t("guide.account.licence.certificate"))),
      visibility: {
        searchable: bool(settings.show_in_search, settings.searchable, a.show_in_search, a.is_public) ?? true,
        clientRequests: bool(settings.accept_client_requests, settings.client_requests, a.accept_client_requests) ?? true,
        companyAssignments: bool(settings.accept_assignments, settings.company_assignments, a.accept_assignments) ?? true,
        showPhone: bool(settings.show_phone, a.show_phone) ?? false,
      },
    };
  });

  /** Option lists from the registration lookups, plus anything only the account carries. */
  function merge(base: Option[] | undefined, extra: Option[]): Option[] {
    const list = [...(base ?? [])];
    for (const o of extra) if (!list.some((x) => x.value === o.value)) list.push(o);
    return list;
  }

  const specialtyOptions = computed(() => merge(options.data.value?.specialties, account.value?.specialtyOptions ?? []));
  const languageOptions = computed(() => merge(options.data.value?.languages, account.value?.languageOptions ?? []));
  const experienceOptions = computed(() => options.data.value?.experience_ranges ?? []);
  const maxSpecialties = computed(() => options.data.value?.limits?.max_specialties);

  // Cities of the guide's country (the registration lookup).
  const cities = useAsyncData(
    () => `guide-account-cities-${account.value?.countryId ?? ""}-${locale.value}`,
    () => (account.value?.countryId ? authApi.cities(Number(account.value.countryId), [account.value.cityId]).catch(() => []) : Promise.resolve([])),
    { watch: [() => account.value?.countryId, locale], default: () => [] }
  );
  const cityOptions = computed<Option[]>(() => {
    const list = (cities.data.value ?? []).map((c) => ({ value: String(c.id), label: c.name }));
    const own = account.value;
    if (own?.cityId && own.city && !list.some((c) => c.value === own.cityId)) list.unshift({ value: own.cityId, label: own.city });
    return list;
  });

  const saving = ref(false);

  /** Multipart, as the requested `POST tours/guide/account`. */
  async function save(p: GuideAccountPayload) {
    const body = new FormData();
    body.append("name", p.name);
    body.append("display_name", p.display_name);
    body.append("email", p.email);
    body.append("phone", p.phone);
    if (p.city_id) body.append("city_id", p.city_id);
    if (p.experience_range) body.append("experience_range", p.experience_range);
    body.append("bio", p.bio);
    p.specialties.forEach((s) => body.append("specialties[]", s));
    p.languages.forEach((l) => body.append("languages[]", l));
    body.append("show_in_search", p.visibility.searchable ? "1" : "0");
    body.append("accept_client_requests", p.visibility.clientRequests ? "1" : "0");
    body.append("accept_assignments", p.visibility.companyAssignments ? "1" : "0");
    body.append("show_phone", p.visibility.showPhone ? "1" : "0");
    if (p.image) body.append("image", p.image);
    else if (p.image === null) body.append("remove_image", "1");

    saving.value = true;
    try {
      await api("tours/guide/account", { method: "POST", body });
      await request.refresh();
    } finally {
      saving.value = false;
    }
  }

  const statusCode = computed(() => (request.error.value as { statusCode?: number } | null)?.statusCode);

  return {
    account,
    specialtyOptions,
    languageOptions,
    experienceOptions,
    maxSpecialties,
    cityOptions,
    saving,
    save,
    loaded: computed(() => !!request.data.value),
    pending: request.pending,
    error: request.error,
    unavailable: computed(() => statusCode.value === 404 || statusCode.value === 405),
    refresh: request.refresh,
  };
}
