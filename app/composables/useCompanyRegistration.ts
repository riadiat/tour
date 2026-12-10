import type { RegistrationState } from "~/types";

/**
 * The signed-in account's company application (`GET company-registration`):
 * request number, status `{ value, label }`, `rejection_reason`, `timeline`.
 *
 * A company account keeps `type: "visitor"` until the application is approved
 * (so every /company/* page sends it to /profile), which makes this the only
 * way to tell a pending company from a visitor. Guides and approved companies
 * never ask. Failures (403/404: no application) resolve to `null`.
 */
export function useCompanyRegistration() {
  const { isAuthenticated, user } = useAuth();
  const authApi = useAuthApi();
  const { locale } = useI18n();

  const request = useAsyncData<RegistrationState | null>(
    "company-registration-state",
    async () => {
      if (!isAuthenticated.value || user.value?.type === "guide" || user.value?.type === "company") return null;
      return authApi.companyStatus().catch(() => null);
    },
    { watch: [() => user.value?.type], dedupe: "defer" }
  );

  const state = computed(() => {
    const s = request.data.value;
    return s?.started ? s : null;
  });

  return {
    state,
    /** A company application exists and isn't approved yet. */
    pending: computed(() => !!state.value && state.value.status?.value !== "approved"),
    rejected: computed(() => state.value?.status?.value === "rejected"),
    /** The trade name entered in step 2, when the API returns it. */
    tradeName: computed(() => {
      const s = state.value;
      if (!s) return "";
      const company = rawObj(s.company) ?? {};
      return rawText(company.trade_name ?? s.trade_name, locale.value);
    }),
    refresh: request.refresh,
    /** Await to have `state` loaded (SSR included). */
    ready: () => request,
  };
}
