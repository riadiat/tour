import type { CompanyStat, CustomerRequest, RequestStatus } from "~/types/company";

/** Filter tabs: every request status plus `all`. */
export type RequestFilter = RequestStatus | "all";

/**
 * Customer requests matched to the company (`/company/requests`), with the
 * page's filtering/search.
 *
 * BACKEND DEPENDENCY: `GET company/requests` (+ `GET company/requests/{id}`)
 * exists (backend reply §7), but its item fields aren't documented and can't
 * be checked without a company token. Until confirmed this returns no
 * requests and `available: false`, so the page shows "coming soon" instead of
 * sample requests. Fields the page needs per item:
 *   id, reference, title, type { value, label }, city, date_from, date_to,
 *   dates_flexible, adults, children, budget_min, budget_max, services[],
 *   status { value, label }, created_at, match (0–100, optional);
 * plus stats { new, offered, accepted, acceptance_rate }.
 */
export function useCompanyRequests() {
  const available = false;

  const filter = ref<RequestFilter>("new");
  const search = ref("");

  const requests = computed<CustomerRequest[]>(() => []);

  const countOf = (status: RequestStatus) =>
    requests.value.filter((r) => r.status === status).length;

  const visible = computed(() => {
    const q = search.value.trim().toLowerCase();
    return requests.value.filter(
      (r) =>
        (filter.value === "all" || r.status === filter.value) &&
        (!q || r.ref.toLowerCase().includes(q) || r.title.toLowerCase().includes(q))
    );
  });

  const stats = computed<CompanyStat[]>(() => []);

  return { available, requests, visible, stats, filter, search, countOf };
}
