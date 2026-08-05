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

/** A CMS legal document (privacy policy / terms), `description` is rich HTML. */
export interface LegalDoc {
  id: number;
  description: string;
  type: string;
  created_at: string;
  updated_at: string;
}

/** Platform-wide counters from GET /user/statistics-network. */
export interface NetworkStats {
  count_partners: number;
  count_meetings: number;
  count_courses: number;
  count_incubator_departments: number;
  count_members: number;
  [key: string]: number;
}

/** A tour guide shown in the "top guides" card grid. */
export interface TourGuide {
  id: number;
  name: string;
  /** Role/title, e.g. "مرشدة سياحية". */
  role: string;
  /** City the guide operates in, e.g. "الرياض". */
  city: string;
  /** Portrait image (public path or absolute URL). */
  image: string;
  /** Average rating, 0–5. */
  rating: number;
  /** Number of reviews behind the rating. */
  reviewsCount: number;
}

/** An exhibition shown in the "top exhibitions" card grid. */
export interface Exhibition {
  id: number;
  title: string;
  /** Category/tag shown in the pill, e.g. "سياحة". */
  category: string;
  description: string;
  /** City the exhibition is held in, e.g. "جدة". */
  city: string;
  /** Cover image (public path or absolute URL). */
  image: string;
  /** Entry price in SAR. */
  price: number;
}

/** Body posted to POST /contact. */
export interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  message: string;
}
