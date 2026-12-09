import type { ApiResponse } from "~/types";

/**
 * The signed-in visitor's favourite tours (backend reply 2026-12-08 §2). All
 * of these need a token 🔒:
 *
 *   GET    tours/my/favorites                     → the full list
 *   POST   tours/my/favorites { type: "tour", id } → add
 *   DELETE tours/my/favorites/tour/{id}           → remove
 *
 * A tour page uses the shortcut `POST` / `DELETE tours/{id}/favorite`. Its
 * current state comes with the tour as `is_favorite`.
 */
export function useFavorites() {
  const api = useApi();

  return {
    /** Add (`on = true`) or remove a tour from the favourites. */
    async setTourFavorite(tourId: string | number, on: boolean) {
      await api<ApiResponse<unknown>>(`tours/${encodeURIComponent(String(tourId))}/favorite`, {
        method: on ? "POST" : "DELETE",
      });
    },

    /** GET tours/my/favorites. */
    async list(params?: { page?: number; per_page?: number }) {
      return api<ApiResponse<unknown[]>>("tours/my/favorites", { params });
    },
  };
}
