import type { ContactPayload } from "~/types";

/**
 * Contact form submission — POST /api/v1/contact (alias of `contact-us`).
 *
 * The API validates through ContactUsRequest (QA reply §1): name 2–50 letters,
 * email, optional phone 7–20 digits, message 5–255, optional
 * `contact_type_id`; extra fields are ignored. 422 → Laravel `errors` bag;
 * 429 after 5 sends/minute per IP.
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
