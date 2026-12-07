import type { ContactPayload } from "~/types";

/**
 * Contact form submission — POST /api/v1/contact-us.
 *
 * The backend reply (`tours-website-frontend.md` §9) names the route
 * `contact-us`; `POST contact` answers 404 on the live API (checked
 * 2026-12-07), so the form could never succeed. The body is unchanged
 * ({ name, email, phone, message }). NOTE (backend): `contact-us` currently
 * accepts an empty body with 200 — it needs server-side validation.
 * Returns a `submit` action plus reactive `loading` state; the caller owns
 * validation and success/error UI.
 */
export function useContact() {
  const api = useApi();
  const loading = ref(false);

  async function submit(payload: ContactPayload) {
    loading.value = true;
    try {
      await api("contact-us", { method: "POST", body: payload });
    } finally {
      loading.value = false;
    }
  }

  return { loading, submit };
}
