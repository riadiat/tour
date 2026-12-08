import type { LegalDoc } from "~/types";

/**
 * SSR-friendly fetch of a legal document (privacy policy / terms):
 * GET `privacy` / GET `terms`.
 *
 * The live API returns `data` as an ARRAY of documents (checked 2026-12-07:
 * `privacy` → `[{ id, description, … }]`, `terms` → `[]` until the admin fills
 * it in). Reading it as a single object made `description` always undefined,
 * so both pages showed "no content". Every row is shown (joined under its
 * `heading` when there are several), and a bare object is still accepted. An empty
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
      // `type=home` is the API default, sent explicitly (QA reply §11). An
      // empty `data` means the admin hasn't entered that text yet.
      const res = await api<{ data: LegalDoc[] | LegalDoc | null }>(type, { params: { type: "home" } });
      const docs = (Array.isArray(res.data) ? res.data : res.data ? [res.data] : []).filter((d) => d?.description);
      if (!docs.length) return null;
      if (docs.length === 1) return docs[0]!;
      // Several rows: one document, each row under its own heading.
      return {
        ...docs[0]!,
        description: docs.map((d) => `${d.heading ? `<h2>${htmlToText(d.heading)}</h2>` : ""}${d.description}`).join(""),
      };
    },
    { watch: [locale] }
  );
}
