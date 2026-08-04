/**
 * Access the configured API client (see app/plugins/api.ts).
 *
 * This is the single entry point for talking to the backend. Group related
 * endpoints into their own small composables that build on top of it, e.g.:
 *
 *   export function useToursApi() {
 *     const api = useApi();
 *     return {
 *       list: (params?: Record<string, unknown>) =>
 *         api<Tour[]>("tours", { params }),
 *       get: (id: string | number) => api<Tour>(`tours/${id}`),
 *       create: (body: TourInput) => api<Tour>("tours", { method: "POST", body }),
 *     };
 *   }
 *
 * For SSR-friendly data fetching prefer `useAsyncData`/`useFetch` wrapping
 * `useApi()` so results are hydrated instead of re-fetched on the client.
 */
export function useApi() {
  return useNuxtApp().$api;
}
