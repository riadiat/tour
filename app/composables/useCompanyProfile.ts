/**
 * `GET company/profile` 🔒, shared by the dashboard layout (status banner),
 * the requests screens (`can_operate`) and settings (the full profile). One
 * request per locale: every caller uses the same `useAsyncData` key.
 *
 * Opens before approval too (company-cycle doc §2), so it is also how the
 * layout learns that an application is still under review or was rejected.
 *
 *   status { value, label }        `approved` once the company may operate
 *   can_operate                    approved **and** licence not expired; when
 *                                  false, sending an offer answers 403
 *   rejection_reason, request_number
 *   license { tourism_license_number, commercial_registration_number,
 *             expires_at, expires_in_days,
 *             status { value: valid|expiring|expired|unknown, label } }
 */
export function useCompanyProfileRequest() {
  const api = useApi();
  const { locale } = useI18n();
  return useAsyncData(
    () => `company-profile-${locale.value}`,
    () => api<unknown>("company/profile"),
    { watch: [locale], dedupe: "defer" }
  );
}

export type CompanyLicenseState = "valid" | "expiring" | "expired" | "unknown";

export function useCompanyProfile() {
  const request = useCompanyProfileRequest();
  const blocked = useState<string | null>("company.blocked", () => null);

  const company = computed(() => {
    const d = rawData(request.data.value);
    return rawObj(d.company) ?? d;
  });

  const status = computed(() => {
    if (!request.data.value) return null;
    const [value, label] = rawCode(company.value.status);
    return value ? { value, label } : null;
  });

  const license = computed(() => {
    const lic = rawObj(company.value.license);
    if (!lic) return null;
    const [code, label] = rawCode(lic.status);
    return {
      state: (["valid", "expiring", "expired", "unknown"].includes(code) ? code : "unknown") as CompanyLicenseState,
      label,
      expiresAt: rawStr(lic.expires_at),
      daysLeft: rawNum(lic.expires_in_days),
    };
  });

  /**
   * The company is not (yet) approved: its profile says so, or any dashboard
   * call answered 403 `company_not_active`.
   */
  const inactive = computed(() => {
    if (blocked.value === "company_not_active") return true;
    const s = status.value?.value;
    return !!s && s !== "approved";
  });

  /** May send offers. Unknown (profile not loaded) counts as yes: the API still decides. */
  const canOperate = computed(() => {
    if (inactive.value) return false;
    const v = company.value.can_operate;
    if (typeof v === "boolean") return v;
    return license.value?.state !== "expired";
  });

  return {
    request,
    company,
    status,
    license,
    inactive,
    rejected: computed(() => status.value?.value === "rejected"),
    rejectionReason: computed(() => rawStr(company.value.rejection_reason)),
    requestNumber: computed(() => rawStr(company.value.request_number)),
    canOperate,
    licenseExpired: computed(() => license.value?.state === "expired"),
    blocked,
  };
}
