/**
 * Picks the Arabic or English variant of a demo string for the active locale.
 * Call it inside a `computed` so content re-renders on a language switch.
 * Only for sample *data* awaiting an API — UI chrome belongs in i18n.
 */
export function useLocaleText() {
  const { locale } = useI18n();
  return (ar: string, en: string) => (locale.value === "ar" ? ar : en);
}
