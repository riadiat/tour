import type { LegalDoc } from "~/types";

/**
 * SSR-friendly fetch of a legal document (privacy policy / terms):
 * GET `privacy` / GET `terms`.
 *
 * The live API returns `data` as an ARRAY of documents (checked 2026-12-07:
 * `privacy` → `[{ id, description, … }]`, `terms` → `[]` until the admin fills
 * it in). Reading it as a single object made `description` always undefined,
 * so both pages showed "no content". We take the first document and still
 * accept a bare object in case the backend changes the envelope. An empty
 * list resolves to `null`, which the page renders as its "no content yet"
 * state — no placeholder legal text is ever shown.
 *
 * The locale is part of the key so switching language refetches (the API
 * client sends the active locale header).
 */
export function useLegalDoc(type: "privacy" | "terms") {
  const api = useApi();
  const { locale } = useI18n();
  return useAsyncData<LegalDoc | null>(
    () => `legal-${type}-${locale.value}`,
    async () => {
      const res = await api<{ data: LegalDoc[] | LegalDoc | null }>(type);
      const doc = Array.isArray(res.data) ? res.data[0] : res.data;
      return doc ?? null;
    },
    { watch: [locale] }
  );
}
