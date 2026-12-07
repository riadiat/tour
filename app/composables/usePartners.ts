/** "all" is a view state, not a partner sector, so it stays out of the data. */
const ALL = "all";

/**
 * State for the home "partners" section: the filter chips, the active one and
 * the partners it lets through. Components depend on this composable rather
 * than on `PARTNERS` directly, so swapping the static roster for an API call
 * later only touches this file.
 */
export function usePartners() {
  const { t } = useI18n();
  const pick = useLocaleText();

  // A plain string so it binds straight to the shared filter-chips v-model.
  const active = ref<string>(ALL);

  const filters = computed(() =>
    [ALL, ...PARTNER_CATEGORIES].map((key) => ({
      key,
      label: t(`home.partners.categories.${key}`),
    }))
  );

  const partners = computed(() =>
    PARTNERS.filter((p) => active.value === ALL || p.category === active.value).map((p) => ({
      id: p.id,
      name: pick(p.name.ar, p.name.en),
      logo: p.logo,
    }))
  );

  return { filters, active, partners };
}
