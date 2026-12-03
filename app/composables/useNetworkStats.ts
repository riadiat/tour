import type { NetworkStats } from "~/types";

/**
 * Platform-wide counters (GET /user/statistics-network) shown in the
 * about-page stats band. Non-critical: on failure the data resolves to `null`
 * and the UI simply keeps the counters at zero.
 */
export function useNetworkStats() {
  const api = useApi();
  return useAsyncData<NetworkStats | null>("network-stats", async () => {
    try {
      const res = await api<{ data: NetworkStats }>("user/statistics-network");
      return res.data ?? null;
    } catch {
      return null;
    }
  });
}
