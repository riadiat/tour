/**
 * "My account & public profile" for the signed-in guide (`/guide/account`).
 *
 *   GET  tours/guide/account                 🔒 the guide's own profile + licence
 *   POST tours/guide/account                 🔒 multipart edit (backend reply
 *        2026-12-09 §5.1): updates only the fields sent and answers with the
 *        GET shape. Fields: `job_title`, `bio`, `city_id`, `languages[]`,
 *        `specialties[]`, `coverage_city_ids[]`, `photo`, and since the offer
 *        cycle (2026-12-10 §5.2) `gender` (male|female) and `experience_range`;
 *        `bio` as text is written in the app language only. Licence and ID
 *        numbers aren't editable here (admin-reviewed; ignored if sent), nor
 *        are name / email / phone / experience, which the page shows read-only.
 *   GET  guide-registration/options             specialty / language / experience lists
 *   GET  user/cities?country_id=…               coverage city choices
 *   GET  tours/guides/{id}                      public profile (bio fallback, see below)
 *
 * Codes vs labels (QA 2026-12-09): the account GET returns `languages`,
 * `specialties` and `category` (experience) as English LABELS
 * ("Arabic", "History & heritage", "4 - 7 years") and `cities` as names, while
 * the POST validates CODES / ids ("ar", "heritage", city ids). Every list is
 * therefore resolved against the registration lookups, read in BOTH languages
 * (label match, case-insensitive), so the form holds codes and sends codes.
 * The same resolver accepts `[{ value, label }]` or bare codes, the shape asked
 * for in BACKEND_REQUESTS.md. The GET has no `bio`; until it does, the bio is
 * read from the public profile.
 *
 * The account response isn't documented beyond `rating` and `reviews` (both
 * always `null` today, BACKEND_REQUESTS.md #8), so the mapper accepts the usual
 * spellings and leaves out whatever is missing. Nothing is filled with sample
 * values: a missing field hides its element.
 */
import type { BadgeTone } from "~/types/company";
import type { GuideOptions, Option } from "~/types";
import { dedupePlaces, placeKey } from "~/composables/useAuthApi";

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
  /** Formatted expiry date (Riyadh), "" when unknown. */
  expires: string;
  /** Days left until expiry (Riyadh calendar days); negative once expired. */
  daysLeft: number | null;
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
  jobTitle: string;
  city: string;
  cityId: string;
  countryId: string;
  experience: string;
  experienceLabel: string;
  years: number | null;
  tours: number | null;
  rating: number | null;
  bio: string;
  /** `male` | `female`, or "" when the account never set it (treated as male). */
  gender: "male" | "female" | "";
  female: boolean;
  specialties: string[];
  languages: string[];
  coverageCityIds: string[];
  /** Coverage cities the API named (merged into the city options). */
  coverageCities: Option[];
  /** Coverage city NAMES (`cities: ["جدة"]`), resolved to ids against the city list. */
  coverageNames: string[];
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
  job_title: string;
  city_id: string;
  bio: string;
  specialties: string[];
  languages: string[];
  coverage_city_ids: string[];
  /** Sent only when chosen. */
  gender?: "male" | "female" | "";
  /** New photo, or `undefined` to keep the current one. */
  photo?: File;
}

export function guideDocTone(status: GuideDocStatus): BadgeTone {
  return ({ verified: "success", pending: "info", expiring: "warning", expired: "danger", rejected: "danger", unknown: "neutral" } as const)[status];
}

const VERIFIED = ["verified", "approved", "active", "valid"];
/** Platform country (Saudi Arabia) when neither the account nor the application names one. */
const DEFAULT_COUNTRY_ID = 250;
const PENDING = ["pending", "under_review", "in_review", "submitted"];
const EXPIRED = ["expired"];
const REJECTED = ["rejected", "declined", "invalid"];

const DAY_MS = 24 * 60 * 60 * 1000;
/** Expiring within 30 days reads "expiring soon" (badge). */
const SOON_DAYS = 30;
/** Within 60 days the page shows the renewal banner. */
export const LICENCE_WARN_DAYS = 60;

/** Today's date in Riyadh as `YYYY-MM-DD` (en-CA formats ISO-like). */
function riyadhToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/** Whole days from today (Riyadh) until a `YYYY-MM-DD…` date; negative once past. */
export function daysUntil(date: string): number | null {
  const day = date.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  return Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${riyadhToday()}T00:00:00Z`)) / DAY_MS);
}

const labelKey = (v: string) => v.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * Raw API list → codes. Accepts `[{ value, label }]`, bare codes, or bare
 * labels in any language of `tables` (matched case-insensitively). Unknown
 * strings are kept as-is, so nothing the guide had is silently dropped.
 */
export function resolveCodes(raw: unknown, tables: Option[][]): string[] {
  const list = Array.isArray(raw) ? raw : typeof raw === "string" && raw ? raw.split(/\s*[,،]\s*/) : [];
  const out: string[] = [];
  for (const item of list) {
    const [value, label] = codeOf(item);
    const code = resolveCode(obj(item) ? value : value || label, tables) || (obj(item) ? resolveCode(label, tables) : "");
    if (code && !out.includes(code)) out.push(code);
  }
  return out;
}

function resolveCode(v: string, tables: Option[][]): string {
  if (!v) return "";
  for (const t of tables) if (t.some((o) => o.value === v)) return v;
  const key = labelKey(v);
  for (const t of tables) {
    const hit = t.find((o) => labelKey(o.label) === key);
    if (hit) return hit.value;
  }
  return v;
}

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

  // The same lookups pinned to each language, only to recognise labels the
  // account sends in whichever language it answers in.
  const optionTables = useAsyncData(
    "guide-options-ar-en",
    async () => {
      const read = (lang: string) =>
        api<{ data?: GuideOptions }>("guide-registration/options", { apiLocale: lang } as object)
          .then((r) => r.data ?? null)
          .catch(() => null);
      const [ar, en] = await Promise.all([read("ar"), read("en")]);
      return [ar, en].filter((o): o is GuideOptions => !!o);
    },
    { default: () => [] as GuideOptions[] }
  );
  const tablesOf = (key: "languages" | "specialties" | "experience_ranges") => [
    ...(options.data.value?.[key] ? [options.data.value[key]] : []),
    ...optionTables.data.value.map((o) => o[key] ?? []),
  ];

  const fmtDate = (value: string) =>
    formatDisplayDate(value, locale.value, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" });

  function docOf(raw: Raw, fallbackTitle: string): GuideDocument {
    const verified = bool(raw.is_verified, raw.verified);
    const [code, label] = raw.status != null ? codeOf(raw.status) : [verified ? "verified" : verified === false ? "pending" : "", ""];
    const expires = str(raw.expires_at, raw.expiry_date, raw.expires_on, raw.valid_until, raw.license_expiry, raw.licence_expiry);
    const expiresAt = expires ? new Date(expires).getTime() : NaN;
    const days = expires ? daysUntil(expires) : null;

    let status: GuideDocStatus = "unknown";
    if (VERIFIED.includes(code.toLowerCase())) status = "verified";
    else if (PENDING.includes(code.toLowerCase())) status = "pending";
    else if (EXPIRED.includes(code.toLowerCase())) status = "expired";
    else if (REJECTED.includes(code.toLowerCase())) status = "rejected";
    // Day-precise in Riyadh time: a licence "until 2026-12-31" is valid that whole day.
    if (days != null) {
      if (days < 0) status = "expired";
      else if (status !== "pending" && status !== "rejected" && days <= SOON_DAYS) status = "expiring";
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
      expires: date,
      daysLeft: days,
    };
  }

  const account = computed<GuideAccount | null>(() => {
    const a = request.data.value;
    if (!a) return null;
    const user = obj(a.user) ?? {};
    const city = obj(a.city);
    const country = obj(a.country);
    const settings = obj(a.settings) ?? obj(a.visibility) ?? obj(a.preferences) ?? {};
    const [expRaw, expRawLabel] = codeOf(a.experience_range ?? a.experience ?? a.category);
    // "4 - 7 years" → "4_7" → the label in the UI language.
    const expCode = resolveCode(expRaw, tablesOf("experience_ranges"));
    const expLabel = options.data.value?.experience_ranges?.find((o) => o.value === expCode)?.label || expRawLabel;
    // Nested `license {…}` or the flat `license_number` / `license_expiry` / `is_verified`.
    const licenceRaw =
      obj(a.license) ??
      obj(a.licence) ??
      (str(a.license_number, a.licence_number, a.license_expiry)
        ? { number: a.license_number ?? a.licence_number, expires_at: a.license_expiry ?? a.licence_expiry, is_verified: a.is_verified }
        : null);
    const certs = [a.certificates, a.documents].find(Array.isArray) as unknown[] | undefined;
    const specialties = resolveCodes(a.specialties, tablesOf("specialties"));
    const languages = resolveCodes(a.languages, tablesOf("languages"));
    // `coverage_cities[] { id, name }` or bare `coverage_city_ids[]`.
    const coverage = Array.isArray(a.coverage_cities)
      ? (a.coverage_cities as unknown[]).map(obj).filter((c): c is Raw => !!c)
          .map((c) => ({ value: str(c.id), label: str(c.name, c.title) })).filter((o) => o.value)
      : optionsOf(a.coverage_city_ids);
    // `cities: ["جدة", "الرياض"]` — names only; resolved to ids against the city list.
    const coverageNames = Array.isArray(a.cities) ? (a.cities as unknown[]).map((c) => codeOf(c)[1]).filter(Boolean) : [];
    const genderRaw = codeOf(a.gender)[0].toLowerCase();
    const gender = genderRaw === "female" || genderRaw === "male" ? genderRaw : "";
    // `bio_translations { ar, en }`: the bio in the app language, the one a text `bio` is saved to.
    const bioTr = obj(a.bio_translations);
    const phone = str(a.phone, user.phone);
    const phoneCode = str(a.phone_code, user.phone_code);

    return {
      publicId: str(a.guide_id, a.public_id, a.id),
      name: str(a.name, a.full_name, user.name),
      displayName: str(a.display_name, a.public_name, a.name, user.name),
      email: str(a.email, user.email),
      phone: phone && phoneCode && !phone.startsWith("0") && !phone.startsWith("+") ? `+${phoneCode.replace(/^\+/, "")} ${phone}` : phone,
      photo: str(a.photo, a.image_url, a.image, a.avatar, a.photo_url, user.image_url, user.image),
      headline: str(a.job_title, a.title, a.headline),
      jobTitle: str(a.job_title, a.title),
      city: str(city?.name, a.city_name, typeof a.city === "string" ? a.city : ""),
      cityId: str(city?.id, a.city_id),
      countryId: str(country?.id, a.country_id, city?.country_id),
      experience: expCode,
      experienceLabel: str(a.experience_label) || expLabel,
      years: num(a.experience_years, a.years_of_experience, a.years),
      tours: num(a.tours_count, a.completed_tours, a.tours),
      rating: num(a.rating, a.average_rating),
      bio: bioTr ? str(bioTr[locale.value]) : str(a.bio, a.about),
      gender,
      female: gender ? gender === "female" : !!bool(a.is_female, a.female),
      specialties,
      languages,
      coverageCityIds: coverage.map((o) => o.value),
      coverageCities: coverage,
      coverageNames,
      // Unknown codes still get a chip (their own text) so they can be removed.
      specialtyOptions: specialties.map((v) => ({ value: v, label: v })),
      languageOptions: languages.map((v) => ({ value: v, label: v })),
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

  // Country: the account's, else the guide application's, else Saudi Arabia.
  const application = useAsyncData(
    "guide-account-application",
    () => (account.value && !account.value.countryId ? authApi.guideStatus().catch(() => null) : Promise.resolve(null)),
    { watch: [() => !!account.value && !account.value.countryId] }
  );
  const countryId = computed(() => {
    const app = application.data.value as Raw | null;
    return account.value?.countryId || str(obj(app?.country)?.id, app?.country_id, obj(obj(app?.profile)?.country)?.id) || String(DEFAULT_COUNTRY_ID);
  });

  // Cities of that country (the registration lookup). Read in Arabic as well,
  // because the account names its cities in Arabic whatever the UI language.
  const cities = useAsyncData(
    () => `guide-account-cities-${countryId.value}-${locale.value}`,
    async () => {
      const read = (lang?: string) =>
        api<{ data?: { id: number; name: string }[] }>("user/cities", {
          params: { country_id: countryId.value },
          ...(lang ? { apiLocale: lang } : {}),
        } as object).then((r) => r.data ?? []).catch(() => []);
      const [current, ar] = await Promise.all([read(), locale.value === "ar" ? Promise.resolve(null) : read("ar")]);
      return { current, ar: ar ?? current };
    },
    { watch: [countryId, locale], default: () => ({ current: [], ar: [] }) }
  );

  /** Coverage city ids: the API's ids, plus its names matched to the (de-duplicated) list. */
  const coverageCityIds = computed<string[]>(() => {
    const own = account.value;
    if (!own) return [];
    const ids = [...own.coverageCityIds];
    const lists = [dedupePlaces(cities.data.value.ar), dedupePlaces(cities.data.value.current)];
    for (const name of own.coverageNames) {
      const key = placeKey(name);
      const hit = lists.map((l) => l.find((c) => placeKey(c.name) === key)).find(Boolean);
      if (hit && !ids.includes(String(hit.id))) ids.push(String(hit.id));
    }
    return ids;
  });

  const cityOptions = computed<Option[]>(() => {
    const list = dedupePlaces(cities.data.value.current, [account.value?.cityId ?? "", ...coverageCityIds.value]).map((c) => ({
      value: String(c.id),
      label: c.name,
    }));
    const own = account.value;
    if (own?.cityId && own.city && !list.some((c) => c.value === own.cityId)) list.unshift({ value: own.cityId, label: own.city });
    for (const c of own?.coverageCities ?? []) if (c.label !== c.value && !list.some((x) => x.value === c.value)) list.push(c);
    return list;
  });

  // Bio: not in the account GET yet (BACKEND_REQUESTS.md) — read the public
  // profile, which shows it as `about`. Only when the account lacks it.
  const publicProfile = useAsyncData(
    () => `guide-account-public-${account.value?.publicId ?? ""}-${locale.value}`,
    async () => {
      const own = account.value;
      if (!own?.publicId || own.bio) return null;
      const res = await api<unknown>(`tours/guides/${own.publicId}`).catch(() => null);
      const root = obj(res);
      return (root && "data" in root ? obj(root.data) : root) ?? null;
    },
    { watch: [() => account.value?.publicId, () => !!account.value?.bio, locale] }
  );
  // With `bio_translations` the account's own bio is authoritative (even empty);
  // older replies had none, so the public profile filled in.
  const hasBio = computed(() => !!obj(request.data.value?.bio_translations) || !!account.value?.bio);
  const bio = computed(() =>
    hasBio.value ? (account.value?.bio ?? "") : str(publicProfile.data.value?.about, publicProfile.data.value?.bio)
  );

  /** Everything the form starts from; `ready` once the lookups it resolves against settled. */
  const formSource = computed(() => {
    const a = account.value;
    if (!a) return null;
    return {
      ready: !options.pending.value && !optionTables.pending.value && !cities.pending.value && !publicProfile.pending.value,
      job_title: a.jobTitle,
      gender: a.gender,
      bio: bio.value,
      specialties: a.specialties,
      languages: a.languages,
      coverage_city_ids: coverageCityIds.value,
    };
  });

  const saving = ref(false);

  /** Multipart `POST tours/guide/account`; answers with the GET shape. */
  async function save(p: GuideAccountPayload) {
    const body = new FormData();
    body.append("job_title", p.job_title);
    if (p.city_id) body.append("city_id", p.city_id);
    body.append("bio", p.bio);
    if (p.gender) body.append("gender", p.gender);
    p.specialties.forEach((s) => body.append("specialties[]", s));
    p.languages.forEach((l) => body.append("languages[]", l));
    p.coverage_city_ids.forEach((c) => body.append("coverage_city_ids[]", c));
    if (p.photo) body.append("photo", p.photo);

    saving.value = true;
    try {
      const res = await api<unknown>("tours/guide/account", { method: "POST", body });
      const root = obj(res);
      const saved = (root && "data" in root ? obj(root.data) : root) ?? null;
      if (saved) request.data.value = saved;
      else await request.refresh();
      // The bio isn't in the account reply yet: re-read it from the public profile.
      await publicProfile.refresh();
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
    formSource,
    bio,
    saving,
    save,
    loaded: computed(() => !!request.data.value),
    /** Resolves once the account and the lookups the form resolves against have settled. */
    ready: () => Promise.all([request, options, optionTables, cities, publicProfile]).then(() => {}),
    pending: request.pending,
    error: request.error,
    unavailable: computed(() => statusCode.value === 404 || statusCode.value === 405),
    refresh: request.refresh,
  };
}

/**
 * The guide's public profile id (`/guides/{id}`), for the header's account
 * menu. Read the same way as `useGuideAccount().account.publicId`: from the
 * account response already cached by `/guide/account`, else from one
 * `GET tours/guide/account`, fetched only when the menu first opens (not on
 * every dashboard page). `""` when the API doesn't expose it
 * (BACKEND_REQUESTS.md #7). Cached per signed-in account.
 */
export function useGuidePublicId() {
  const api = useApi();
  const { locale } = useI18n();
  const { user } = useAuth();

  const state = useState<{ owner: string; id: string } | null>("guide.publicId", () => null);
  const owner = computed(() => String(user.value?.id ?? ""));
  const publicId = computed(() => (state.value && state.value.owner === owner.value ? state.value.id : null));

  let inflight: Promise<void> | null = null;
  function load() {
    if (publicId.value !== null) return Promise.resolve();
    const cached = useNuxtData<Raw | null>(`guide-account-${locale.value}`).data.value;
    inflight ??= (async () => {
      let a: Raw | null = cached ?? null;
      if (!a) {
        try {
          const res = await api<unknown>("tours/guide/account");
          const root = obj(res);
          a = (root && "data" in root ? obj(root.data) : root) ?? null;
        } catch {
          a = null;
        }
      }
      // A failed request isn't cached: the next open retries.
      if (a) state.value = { owner: owner.value, id: str(a.guide_id, a.public_id, a.id) };
    })().finally(() => (inflight = null));
    return inflight;
  }

  return { publicId, load };
}
