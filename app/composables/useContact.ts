import type { ContactPayload } from "~/types";

/**
 * Contact form submission — POST /contact (same endpoint as riadiat).
 * Returns a `submit` action plus reactive `loading` state; the caller owns
 * validation and success/error UI.
 */
export function useContact() {
  const api = useApi();
  const loading = ref(false);

  async function submit(payload: ContactPayload) {
    loading.value = true;
    try {
      await api("contact", { method: "POST", body: payload });
    } finally {
      loading.value = false;
    }
  }

  return { loading, submit };
}
