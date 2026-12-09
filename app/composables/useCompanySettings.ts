import type { BadgeTone } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/**
 * Company settings (`/company/settings`).
 *
 *   GET  company/profile 🔒            the profile (fields read defensively)
 *   POST company/profile 🔒 multipart  `trade_name[ar]`, `trade_name[en]`,
 *        `email`, `phone`, `bio`, `logo` (field names to be confirmed,
 *        BACKEND_REQUESTS.md #24)
 *
 * Licences are managed by the admin (backend reply §7), so they're read-only
 * here. Bank account, team and notification preferences have no endpoint
 * yet: their cards show what the profile returns and send changes to support.
 */
export interface CompanyLicense {
  key: string;
  title: string;
  meta: string;
  url: string;
  status: { label: string; tone: BadgeTone };
  expiring: boolean;
}

export interface CompanyMember {
  id: string;
  name: string;
  role: string;
}

export interface CompanyProfile {
  nameAr: string;
  nameEn: string;
  email: string;
  phone: string;
  cities: string;
  languages: string;
  bio: string;
  logo: string;
  licenses: CompanyLicense[];
  bank: { name: string; holder: string; iban: string; verified: boolean } | null;
  members: CompanyMember[];
}

export interface CompanyProfilePayload {
  nameAr: string;
  nameEn: string;
  email: string;
  phone: string;
  bio: string;
  logo?: File | null;
}

const VERIFIED = ["verified", "approved", "active", "valid", "accepted"];

export function useCompanySettings() {
  const api = useApi();
  const { t, locale } = useI18n();

  const request = useAsyncData(
    () => `company-profile-${locale.value}`,
    () => api<unknown>("company/profile"),
    { watch: [locale] }
  );

  const fmt = (v: string) =>
    formatDisplayDate(v, locale.value, { day: "numeric", month: "long", year: "numeric", numberingSystem: "latn" });

  const names = (v: unknown) =>
    (Array.isArray(v) ? v : [])
      .map((x) => (rawObj(x) ? rawText(rawObj(x)!.name ?? rawObj(x)!.label ?? rawObj(x)!.title, locale.value) : rawStr(x)))
      .filter(Boolean)
      .join(locale.value === "ar" ? "، " : ", ");

  function license(key: string, title: string, number: string, expiresAt: string, url: string, statusCode = ""): CompanyLicense {
    const exp = expiresAt ? new Date(expiresAt) : null;
    const days = exp && !Number.isNaN(exp.getTime()) ? Math.ceil((exp.getTime() - Date.now()) / 864e5) : null;
    let status: CompanyLicense["status"] = { label: t("company.settings.license.verified"), tone: "success" };
    if (days != null && days < 0) status = { label: t("company.settings.license.expired"), tone: "danger" };
    else if (days != null && days <= 60) status = { label: t("company.settings.license.expires_in", { n: days }), tone: "accent" };
    else if (statusCode && !VERIFIED.includes(statusCode)) status = { label: t("company.settings.license.pending"), tone: "info" };
    const metaParts = [
      number && t("company.settings.license.number", { n: number }),
      exp && days != null && t(days < 0 ? "company.settings.license.expired_on" : "company.settings.license.valid_until", { date: fmt(expiresAt) }),
    ].filter(Boolean);
    return { key, title, meta: metaParts.join(" · "), url, status, expiring: status.tone !== "success" };
  }

  function licensesOf(d: RawRecord): CompanyLicense[] {
    if (Array.isArray(d.licenses) && d.licenses.length) {
      return d.licenses
        .map((x) => rawObj(x))
        .filter((x): x is RawRecord => !!x)
        .map((l, i) => {
          const [code, label] = rawCode(l.type);
          const file = rawObj(l.file);
          return license(
            rawStr(l.id) || String(i),
            rawText(l.title ?? l.name, locale.value) || label || code,
            rawStr(l.number, l.license_number),
            rawStr(l.expires_at, l.expiry_date),
            rawStr(l.url, l.file_url, file?.url, typeof l.file === "string" ? l.file : ""),
            rawCode(l.status)[0]
          );
        });
    }
    const out: CompanyLicense[] = [];
    const tourism = rawStr(d.tourism_license_number);
    if (tourism) {
      out.push(license("tourism", t("company.settings.license.tourism"), tourism, rawStr(d.license_expires_at), rawStr(d.activity_license_file, d.activity_license_url)));
    }
    const cr = rawStr(d.commercial_registration_number);
    if (cr) {
      out.push(license("cr", t("company.settings.license.cr"), cr, rawStr(d.commercial_registration_expires_at), rawStr(d.commercial_registration_file, d.commercial_registration_url)));
    }
    return out;
  }

  const profile = computed<CompanyProfile | null>(() => {
    if (!request.data.value) return null;
    const d = rawData(request.data.value);
    const company = rawObj(d.company) ?? d;
    const trade = rawObj(company.trade_name) ?? rawObj(company.name);
    const logo = rawObj(company.logo);
    const bank = rawObj(company.bank_account) ?? rawObj(company.bank);
    const iban = rawStr(bank?.iban_masked, bank?.iban);
    const last4 = rawStr(bank?.iban_last4) || (iban ? iban.replace(/\s/g, "").slice(-4) : "");

    return {
      nameAr: rawStr(trade?.ar, company.name_ar, typeof company.trade_name === "string" ? company.trade_name : ""),
      nameEn: rawStr(trade?.en, company.name_en),
      email: rawStr(company.email),
      phone: rawStr(company.phone),
      cities: names(company.destination_cities ?? company.cities ?? company.destinations),
      languages: names(company.languages),
      bio: rawText(company.bio ?? company.description ?? company.about, locale.value),
      logo: rawStr(typeof company.logo === "string" ? company.logo : "", logo?.url, company.logo_url),
      licenses: licensesOf(company),
      bank: bank
        ? {
            name: rawText(bank.bank_name ?? bank.name, locale.value),
            holder: rawStr(bank.holder_name, bank.account_name),
            iban: last4 ? `SA•• •••• •••• ${last4}` : "",
            verified: bank.verified === true || VERIFIED.includes(rawCode(bank.status)[0]),
          }
        : null,
      members: (Array.isArray(company.members) ? company.members : Array.isArray(company.team) ? company.team : [])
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

  async function save(p: CompanyProfilePayload) {
    const body = new FormData();
    body.append("trade_name[ar]", p.nameAr);
    if (p.nameEn) body.append("trade_name[en]", p.nameEn);
    body.append("email", p.email);
    body.append("phone", p.phone);
    body.append("bio", p.bio);
    if (p.logo) body.append("logo", p.logo);
    saving.value = true;
    try {
      await api("company/profile", { method: "POST", body });
      await request.refresh();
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
