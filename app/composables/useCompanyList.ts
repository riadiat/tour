/**
 * Fetches one `company/*` list endpoint and pages it for the dashboard tables.
 *
 * The list endpoints' paging isn't documented: when the response carries a
 * Laravel `meta { current_page, last_page, total }` the pager drives the
 * server's `page` param; otherwise the whole list is paged in the browser.
 * Tabs and search filter the loaded rows (see each screen's composable);
 * `query` adds server-side filters (e.g. `{ status, q }`), and a change in it
 * starts again from page 1.
 */
export function useCompanyList(
  key: string,
  path: string,
  listKeys: string[] = [],
  query: () => Record<string, string | undefined> = () => ({})
) {
  const api = useApi();
  const { locale } = useI18n();

  const serverPage = ref(1);
  // Empty values aren't sent.
  const filters = computed(() =>
    Object.fromEntries(Object.entries(query()).filter(([, v]) => v != null && v !== "")) as Record<string, string>
  );
  watch(filters, () => (serverPage.value = 1));

  const request = useAsyncData(
    () => `company-${key}-${locale.value}-${serverPage.value}-${new URLSearchParams(filters.value)}`,
    () => api<unknown>(path, { query: { ...filters.value, page: serverPage.value } }),
    { watch: [locale, serverPage, filters] }
  );

  const parsed = computed(() => rawList(request.data.value, ...listKeys));

  const rawMeta = computed(() => {
    const root = rawObj(request.data.value);
    return rawObj(root?.meta) ?? rawObj(rawObj(root?.data)?.meta);
  });

  const meta = computed(() => {
    const m = rawMeta.value;
    const last = rawNum(m?.last_page);
    if (!m || last == null) return null;
    return { last, total: rawNum(m.total) ?? 0, perPage: rawNum(m.per_page) ?? 0 };
  });

  const status = computed(() => rawStatus(request.error.value));

  return {
    /** The whole response, for fields beside the list (totals, rates…). */
    raw: request.data,
    items: computed(() => parsed.value.items),
    /** `stats` / `summary` / `totals` beside the list, else `meta.counts`. */
    stats: computed(() => parsed.value.stats ?? rawObj(rawMeta.value?.counts)),
    meta,
    serverPage,
    pending: request.pending,
    error: request.error,
    /** Endpoint not live (404/405): the page shows "coming soon", not an error. */
    unavailable: computed(() => status.value === 404 || status.value === 405),
    refresh: request.refresh,
  };
}

/** The search box's text, trimmed and settled for 300 ms, for a `?q=` param. */
export function useDebouncedSearch(search: Ref<string>, delay = 300) {
  const settled = ref(search.value.trim());
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(search, (v) => {
    clearTimeout(timer);
    timer = setTimeout(() => (settled.value = v.trim()), delay);
  });
  if (getCurrentScope()) onScopeDispose(() => clearTimeout(timer));
  return settled;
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
