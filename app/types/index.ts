// Shared app-wide types. Add domain models here (or split into files under
// this folder) as the project grows.

/** Standard envelope returned by the backend for most endpoints. */
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

/** Paginated list envelope. */
export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface User {
  id: number;
  name: string;
  email: string;
  image?: string | null;
}
