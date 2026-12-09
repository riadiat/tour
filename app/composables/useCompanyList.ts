/**
 * Fetches one `company/*` list endpoint and pages it for the dashboard tables.
 *
 * The list endpoints' paging isn't documented: when the response carries a
 * Laravel `meta { current_page, last_page, total }` the pager drives the
 * server's `page` param; otherwise the whole list is paged in the browser.
 * Tabs and search filter the loaded rows (see each screen's composable).
 */
export function useCompanyList(key: string, path: string, listKeys: string[] = []) {
  const api = useApi();
  const { locale } = useI18n();

  const serverPage = ref(1);

  const request = useAsyncData(
    () => `company-${key}-${locale.value}-${serverPage.value}`,
    () => api<unknown>(path, { query: { page: serverPage.value } }),
    { watch: [locale, serverPage] }
  );

  const parsed = computed(() => rawList(request.data.value, ...listKeys));

  const meta = computed(() => {
    const root = rawObj(request.data.value);
    const m = rawObj(root?.meta) ?? rawObj(rawObj(root?.data)?.meta);
    const last = rawNum(m?.last_page);
    if (!m || last == null) return null;
    return { last, total: rawNum(m.total) ?? 0, perPage: rawNum(m.per_page) ?? 0 };
  });

  const status = computed(() => rawStatus(request.error.value));

  return {
    items: computed(() => parsed.value.items),
    stats: computed(() => parsed.value.stats),
    meta,
    serverPage,
    pending: request.pending,
    error: request.error,
    /** Endpoint not live (404/405): the page shows "coming soon", not an error. */
    unavailable: computed(() => status.value === 404 || status.value === 405),
    refresh: request.refresh,
  };
}

/** Pager state for a table: "showing 1–7 of 17" plus previous / next. */
export interface CompanyPager {
  from: number;
  to: number;
  total: number;
  hasPrev: boolean;
  hasNext: boolean;
  prev: () => void;
  next: () => void;
}

export function useCompanyPager<T>(
  rows: Ref<T[]>,
  list: Pick<ReturnType<typeof useCompanyList>, "meta" | "serverPage">,
  size = 7
) {
  const page = ref(1);
  // Any filter / search change narrows the rows: start from the first page.
  watch(() => rows.value.length, () => (page.value = 1));

  const visible = computed(() =>
    list.meta.value ? rows.value : rows.value.slice((page.value - 1) * size, page.value * size)
  );

  const pager = computed<CompanyPager>(() => {
    const m = list.meta.value;
    if (m) {
      const p = list.serverPage.value;
      const per = m.perPage || rows.value.length;
      return {
        from: rows.value.length ? (p - 1) * per + 1 : 0,
        to: (p - 1) * per + rows.value.length,
        total: m.total,
        hasPrev: p > 1,
        hasNext: p < m.last,
        prev: () => list.serverPage.value--,
        next: () => list.serverPage.value++,
      };
    }
    const total = rows.value.length;
    return {
      from: total ? (page.value - 1) * size + 1 : 0,
      to: Math.min(page.value * size, total),
      total,
      hasPrev: page.value > 1,
      hasNext: page.value * size < total,
      prev: () => page.value--,
      next: () => page.value++,
    };
  });

  return { visible, pager };
}
