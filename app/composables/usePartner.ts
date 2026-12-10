import type { ApiResponse, IdOption, PartnerPayload } from "~/types";

/** A `{ value, label }` option from `GET partner-requests/options`. */
export type PartnerTypeOption = {
  value: string;
  label: string;
};

/** Saudi Arabia's id in `user/countries`, used if the list has no `SA` code. */
const SAUDI_COUNTRY_ID = 250;

/**
 * "Be a partner" lead submission: POST /partner-requests (public, no token).
 *
 * Live API rules (checked against api.riadiat.sa on 2026-12-09):
 *   required: name, company_name, email, phone_code, phone, partner_type
 *   optional: city_id (int), website (url), message (string)
 *   201 `{ message, data: [] }`; 422 Laravel `errors` bag keyed by those names.
 * `partner_type` must be one of `GET partner-requests/options →
 * data.partner_types[].value` (tour_operator, hotel, …), labelled in the
 * request locale. Anything outside the rules above (e.g. a commercial
 * register number) is not validated, so it is not sent.
 *
 * Exposes the select options (partner types + Saudi cities with ids), a
 * `submit` action and reactive `loading`; the caller owns validation and
 * success/error UI.
 */
export function usePartner() {
  const api = useApi();
  const authApi = useAuthApi();
  const { locale } = useI18n();
  const loading = ref(false);

  const types = useAsyncData(
    () => `partner-types-${locale.value}`,
    async () => {
      const res = await api<ApiResponse<{ partner_types?: PartnerTypeOption[] }>>(
        "partner-requests/options"
      );
      return res.data?.partner_types ?? [];
    },
    { watch: [locale], default: () => [] as PartnerTypeOption[] }
  );

  const cities = useAsyncData(
    () => `partner-cities-${locale.value}`,
    async () => {
      const countries = (await authApi.countries()) as Array<IdOption & { code?: string }>;
      const saudi = countries.find((c) => c.code === "SA")?.id ?? SAUDI_COUNTRY_ID;
      return authApi.cities(saudi);
    },
    { watch: [locale], default: () => [] as IdOption[] }
  );

  async function submit(payload: PartnerPayload) {
    loading.value = true;
    try {
      await api("partner-requests", { method: "POST", body: payload });
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    submit,
    typeOptions: computed(() => types.data.value ?? []),
    cityOptions: computed(() =>
      (cities.data.value ?? []).map((c) => ({ value: String(c.id), label: c.name }))
    ),
  };
}
