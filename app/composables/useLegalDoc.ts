import type { LegalDoc } from "~/types";

/**
 * SSR-friendly fetch of a legal document (privacy policy / terms).
 * Wired to the same endpoints as riadiat: GET `privacy` / GET `terms`,
 * each returning `{ data: LegalDoc }`.
 */
export function useLegalDoc(type: "privacy" | "terms") {
  const api = useApi();
  return useAsyncData<LegalDoc>(`legal-${type}`, async () => {
    const res = await api<{ data: LegalDoc }>(type);
    return res.data;
  });
}
