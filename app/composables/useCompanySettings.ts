import type { BadgeTone } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/**
 * Company settings (`/company/settings`), company-cycle doc §4.
 *
 *   GET company/profile 🔒 (opens before approval) — old keys (`trade_name`
 *     string, `services` raw codes) plus:
 *     license { tourism_license_number, commercial_registration_number,
 *       expires_at, expires_in_days, status { value: valid|expiring|expired|unknown, label } },
 *     trade_name_translations { ar, en }, contact_name, email, phone,
 *     specialization, guides_count_range, country, city, destinations[],
 *     other_destinations[], service_options[], tax_number (masked),
 *     request_number, status, approved_at, rejection_reason, can_operate,
 *     documents[] { id, type, label, file_name, mime_type, size, url (signed,
 *       30 min), status, expires_at, uploaded_at }
 *   PUT/POST company/profile 🔒 (approved only) — accepts `website`,
 *     `contact_job_title`, `destination_city_ids[]`, `services[]`, `logo`;
 *     answers like the GET.
 *
 * Name, contact, email, phone and cities aren't editable through the API:
 * they're shown read-only and changed through support. Documents can't be
 * uploaded or replaced yet (§8): the card sends that to support too.
 */
export interface CompanyDocument {
  id: string;
  label: string;
  fileName: string;
  size: string;
  url: string;
  status: { label: string; tone: BadgeTone } | null;
  uploadedAt: string;
}

export interface CompanyLicenseInfo {
  tourism: string;
  cr: string;
  expiresAt: string;
  status: { label: string; tone: BadgeTone };
  /** Renewal is needed soon or now. */
  attention: boolean;
}

export interface CompanyMember {
  id: string;
  name: string;
  role: string;
}

export interface CompanyProfile {
  nameAr: string;
  nameEn: string;
  contactName: string;
  jobTitle: string;
  website: string;
  email: string;
  phone: string;
  specialization: string;
  cities: string;
  services: string;
  taxNumber: string;
  logo: string;
  license: CompanyLicenseInfo | null;
  documents: CompanyDocument[];
  members: CompanyMember[];
}

export interface CompanyProfilePayload {
  website: string;
  jobTitle: string;
  logo?: File | null;
}

const STATUS_TONE: Record<string, BadgeTone> = {
  approved: "success",
  valid: "success",
  pending: "info",
  under_review: "info",
  submitted: "info",
  expiring: "warning",
  expired: "danger",
  rejected: "danger",
  unknown: "neutral",
};

export function useCompanySettings() {
  const api = useApi();
  const { t, te, locale } = useI18n();
  const request = useCompanyProfileRequest();

  const sep = () => (locale.value === "ar" ? "، " : ", ");
  const fmt = (v: string) =>
    v ? formatDisplayDate(v, locale.value, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" }) : "";

  const names = (v: unknown) =>
    (Array.isArray(v) ? v : [])
      .map((x) => (rawObj(x) ? rawText(rawObj(x)!.name ?? rawObj(x)!.label ?? rawObj(x)!.title, locale.value) : rawStr(x)))
      .filter(Boolean);

  /** "••••5678": only the last four digits of a licence / registration number. */
  const mask = (n: string) => (n.length > 4 && !/[•*x]/i.test(n) ? `••••${n.slice(-4)}` : n);

  const size = (bytes: number | null) => {
    if (bytes == null) return "";
    const kb = bytes / 1024;
    return kb < 1024 ? `${Math.max(1, Math.round(kb))} KB` : `${(kb / 1024).toFixed(1)} MB`;
  };

  const statusOf = (v: unknown, fallbackKey = "") => {
    const [code, label] = rawCode(v);
    if (!code && !label) return null;
    const key = `company.settings.license.state.${code}`;
    return { label: label || (te(key) ? t(key) : fallbackKey || code), tone: STATUS_TONE[code] ?? "neutral" };
  };

  function licenseOf(c: RawRecord): CompanyLicenseInfo | null {
    const lic = rawObj(c.license) ?? c;
    const tourism = rawStr(lic.tourism_license_number, c.tourism_license_number);
    const cr = rawStr(lic.commercial_registration_number, c.commercial_registration_number);
    const expiresAt = rawStr(lic.expires_at, c.license_expires_at);
    if (!tourism && !cr && !expiresAt) return null;
    const days = rawNum(lic.expires_in_days);
    const [code] = rawCode(lic.status);
    let status = statusOf(lic.status);
    if (code === "expiring" && days != null) status = { label: t("company.settings.license.expires_in", { n: days }, days), tone: "warning" };
    return {
      tourism: mask(tourism),
      cr: mask(cr),
      expiresAt: fmt(expiresAt),
      status: status ?? { label: t("company.settings.license.state.unknown"), tone: "neutral" },
      attention: code === "expiring" || code === "expired",
    };
  }

  function documentsOf(c: RawRecord): CompanyDocument[] {
    return (Array.isArray(c.documents) ? c.documents : [])
      .map((x) => rawObj(x))
      .filter((x): x is RawRecord => !!x)
      .map((d, i) => {
        const [type] = rawCode(d.type);
        const typeKey = `company.settings.license.${type === "tourism_license" ? "tourism" : type === "commercial_registration" ? "cr" : ""}`;
        return {
          id: rawStr(d.id) || String(i),
          label: rawStr(d.label) || (type && te(typeKey) ? t(typeKey) : type),
          fileName: rawStr(d.file_name),
          size: size(rawNum(d.size)),
          url: rawStr(d.url),
          status: statusOf(d.status),
          uploadedAt: fmt(rawStr(d.uploaded_at)),
        };
      });
  }

  const profile = computed<CompanyProfile | null>(() => {
    if (!request.data.value) return null;
    const d = rawData(request.data.value);
    const c = rawObj(d.company) ?? d;
    const translations = rawObj(c.trade_name_translations) ?? rawObj(c.trade_name) ?? {};
    const logo = rawObj(c.logo);
    const cities = [...names(c.destinations), ...names(c.other_destinations)];
    const city = rawText(rawObj(c.city)?.name, locale.value);
    if (city && !cities.includes(city)) cities.unshift(city);

    return {
      nameAr: rawStr(translations.ar, typeof c.trade_name === "string" ? c.trade_name : ""),
      nameEn: rawStr(translations.en),
      contactName: rawStr(c.contact_name),
      jobTitle: rawStr(c.contact_job_title),
      website: rawStr(c.website),
      email: rawStr(c.email),
      phone: rawStr(c.phone),
      specialization: rawCode(c.specialization)[1],
      cities: cities.join(sep()),
      services: (names(c.service_options).length ? names(c.service_options) : names(c.services)).join(sep()),
      taxNumber: rawStr(c.tax_number),
      logo: rawStr(typeof c.logo === "string" ? c.logo : "", logo?.url, c.logo_url),
      license: licenseOf(c),
      documents: documentsOf(c),
      members: (Array.isArray(c.members) ? c.members : Array.isArray(c.team) ? c.team : [])
        .map((x) => rawObj(x))
        .filter((x): x is RawRecord => !!x)
        .map((m) => ({
          id: rawStr(m.id, m.email),
          name: rawStr(m.name),
          role: [rawCode(m.role)[1] || rawStr(m.job_title, m.role), rawStr(m.permissions_label)].filter(Boolean).join(" · "),
        }))
        .filter((m) => m.name),
    };
  });

  const saving = ref(false);

  /** Saves the editable fields; the answer is the profile itself, so the cache is replaced with it. */
  async function save(p: CompanyProfilePayload) {
    const body = new FormData();
    body.append("website", p.website);
    body.append("contact_job_title", p.jobTitle);
    if (p.logo) body.append("logo", p.logo);
    saving.value = true;
    try {
      const res = await api<unknown>("company/profile", { method: "POST", body });
      const d = rawData(res);
      if (d.trade_name != null || d.license != null || d.status != null) request.data.value = res;
      else await request.refresh();
    } finally {
      saving.value = false;
    }
  }

  const status = computed(() => rawStatus(request.error.value));

  return {
    profile,
    saving,
    save,
    pending: request.pending,
    error: request.error,
    unavailable: computed(() => status.value === 404 || status.value === 405),
    refresh: request.refresh,
  };
}
