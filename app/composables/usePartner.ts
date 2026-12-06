import type { PartnerPayload } from "~/types";

/**
 * "Be a partner" lead submission — POST /partner-requests. Mirrors
 * `useContact()`: exposes a `submit` action plus reactive `loading`; the
 * caller owns validation and success/error UI.
 */
export function usePartner() {
  const api = useApi();
  const loading = ref(false);

  async function submit(payload: PartnerPayload) {
    loading.value = true;
    try {
      await api("partner-requests", { method: "POST", body: payload });
    } finally {
      loading.value = false;
    }
  }

  return { loading, submit };
}
