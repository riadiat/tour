// Shared app-wide types. Add domain models here (or split into files under
// this folder) as the project grows.

/** Standard envelope returned by the backend for most endpoints. */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  /** `false` on a handled refusal answered with 200 (e.g. a wrong reset code). */
  success?: boolean;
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

/** Account role, as returned by login/verify and `GET user/me` (`type`). */
export type UserRole = "visitor" | "guide" | "company";

export interface User {
  id: number;
  name: string;
  /** `null` for phone-only accounts. */
  email: string | null;
  image?: string | null;
  phone_code?: string | null;
  phone?: string | null;
  locale?: string | null;
  /** Account role — drives access to the /company and /guide dashboards. */
  type?: UserRole | string | null;
  /**
   * The account is linked to a Riadiat platform account (signed up / in
   * through Riadiat). Requested from the backend (BACKEND_REQUESTS.md); until
   * `user/me` returns it, it is absent and the "unified Riadiat account" badge
   * stays hidden.
   */
  riadiat_linked?: boolean | null;
}

/** A CMS legal document (privacy policy / terms), `description` is rich HTML. */
export interface LegalDoc {
  id: number | string;
  /** HTML title of the row, e.g. `<p dir="rtl">سياسة الخصوصية</p>`. */
  heading?: string | null;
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
  /** Average rating, 0–5. `null` when there's no rating yet (hide the row). */
  rating: number | null;
  /** Number of reviews behind the rating. */
  reviewsCount?: number;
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
  /** Entry price in SAR; 0 means free entry. */
  price: number;
  /** ISO start date-time, when known. */
  startsAt?: string | null;
}

/** Body posted to POST /contact. */
export interface ContactPayload {
  name: string;
  email: string;
  /** Optional: 7–20 digits (`+`, spaces, `-` allowed). */
  phone?: string;
  message: string;
  contact_type_id?: number;
}

/** POST partner-requests — "Be a partner" lead form (see pages/partner.vue). */
/** Body of POST /partner-requests (field names as the API validates them). */
export interface PartnerPayload {
  name: string;
  company_name: string;
  email: string;
  /** Dial code without "+", e.g. "966". */
  phone_code: string;
  /** National number, digits only, no leading 0 or country code. */
  phone: string;
  /** One of `GET partner-requests/options → partner_types[].value`. */
  partner_type: string;
  city_id?: number;
  website?: string;
  message?: string;
}

/* ─────────────────────────── Auth ────────────────────────────────────────
 * Shapes for the auth/registration endpoints in the Riadiat tours API
 * (see Riadiat_Tours.postman_collection.json). All paths live under the
 * `user/auth`, `guide-registration` and `company-registration` groups and are
 * consumed through `useAuthApi()`.
 * ---------------------------------------------------------------------------*/

/** A `{value, label}` choice — the backend expects `value`, `label` is localized. */
export interface Option {
  value: string;
  label: string;
}

/** A `{id, name}` choice for countries/cities — the backend expects the `id`. */
export interface IdOption {
  id: number;
  name: string;
}

/** POST user/auth/login. `fcm_token` is the optional Firebase device token. */
export interface LoginPayload {
  email: string;
  password: string;
  fcm_token?: string | null;
}

/**
 * Login / verification success data. The token may arrive under a few keys
 * across endpoints, so `useAuthApi` normalizes it before returning.
 */
export interface AuthSession {
  token?: string;
  access_token?: string;
  user?: User;
  type?: string;
}

/** POST user/auth/verify-code — email channel (guide/company sign-up). */
export interface VerifyCodePayload {
  email: string;
  pin_code: string;
  fcm_token?: string | null;
}

/**
 * POST user/auth/verify-code-phone — phone channel. Verified against the live
 * API: the phone variant's code field is `pin_code_phone` (the email
 * `verify-code` variant uses `pin_code`). Only `phone` + `pin_code_phone` are
 * required.
 */
export interface VerifyCodePhonePayload {
  phone: string;
  pin_code_phone: string;
  fcm_token?: string | null;
}

/** Data returned by an account-creation step before email verification. */
export interface AccountCreated {
  type: string;
  verification_required: boolean;
  verification_channel: "email" | "phone";
  email?: string;
  phone?: string;
  request_number?: string;
}

/** POST guide-registration/account / company-registration/account. */
export interface GuideAccountPayload {
  name: string;
  email: string;
  phone_code: string;
  phone: string;
  password: string;
}
export interface CompanyAccountPayload extends GuideAccountPayload {
  job_title?: string;
}

/** Options for the guide "professional profile" step. */
export interface GuideOptions {
  languages: Option[];
  experience_ranges: Option[];
  specialties: Option[];
  limits: { max_specialties: number; bio_max_words: number; max_upload_kb: number };
}

/** Options for the company "company details" step. */
export interface CompanyOptions {
  specializations: Option[];
  guides_count_ranges: Option[];
  services: Option[];
  limits: { max_upload_kb: number };
}

/** PUT guide-registration/profile. Localized `bio` may be a string or {ar,en}. */
export interface GuideProfilePayload {
  country_id?: number;
  city_id?: number;
  languages?: string[];
  other_languages?: string[];
  experience_range?: string;
  specialties?: string[];
  coverage_city_ids?: number[];
  other_cities?: string[];
  bio?: string | { ar?: string; en?: string };
  /** BACKEND: confirm the stored field (`gender` and/or `is_female`). */
  gender?: "female" | "male";
  is_female?: boolean;
  save_draft?: boolean;
}

/** PUT company-registration/company. */
export interface CompanyDetailsPayload {
  trade_name?: string | { ar?: string; en?: string };
  commercial_registration_number?: string;
  specialization?: string;
  country_id?: number;
  city_id?: number;
  guides_count_range?: string;
  destination_city_ids?: number[];
  other_destinations?: string[];
  services?: string[];
  website?: string;
  save_draft?: boolean;
}

/** One row of the registration status timeline. */
export interface RegistrationTimelineRow {
  key: string;
  state: "done" | "current" | "rejected" | "upcoming";
  email_verified?: boolean;
}

/** Shared shape of GET/PUT guide-registration & company-registration. */
export interface RegistrationState {
  started: boolean;
  request_number?: string;
  status: Option;
  is_editable: boolean;
  rejection_reason?: string | null;
  timeline: RegistrationTimelineRow[];
  current_step: string;
  [key: string]: unknown;
}

// --- Tours home (GET /api/v1/tours/home) ---------------------------------
// One request feeds the whole tours landing page; each key below is a section
// in top-to-bottom order. A `null` value means "hide that element" (see the
// collection notes). Shapes are defensive — unknown/missing keys fall back to
// the localized placeholder content baked into each Home* component.

/** A `{ value, label }` pair the API uses for enum-like fields (localized label). */
export interface Labeled {
  value: string;
  label: string;
}

/** A tour card — shared by `featured_tours`, `/schedule` and `/related`. */
export interface TourCardData {
  id: number;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  image: string;
  attendance?: Labeled | null;
  category?: Labeled | string | null;
  location?: string | null;
  date_from?: string | null;
  date_to?: string | null;
  duration?: string | null;
  price?: number | string | null;
  seats_remaining?: number | null;
  attendees_count?: number | null;
  /** Saved to the signed-in visitor's favourites (false when signed out). */
  is_favorite?: boolean | null;
  /** International tours only: display-ready visa line + a short note line. */
  visa?: string | null;
  note?: string | null;
}

export interface HomeHeroSlide {
  badge?: string | null;
  title: string;
  subtitle?: string | null;
  caption?: string | null;
  image: string;
}

export interface HomeHeroStats {
  tours: number | null;
  destinations: number | null;
  guides: number | null;
  travelers: number | null;
  rating: number | null;
}

/** A destination city in the hero search (`hero.search.destinations[]`). */
export interface HomeSearchCity {
  id: number;
  name: string;
}

export interface HomeHeroSearch {
  destinations?: HomeSearchCity[];
  categories?: Labeled[];
  attendance?: Labeled[];
  max_price?: number | null;
}

export interface HomeHero {
  slides: HomeHeroSlide[];
  stats: HomeHeroStats;
  search: HomeHeroSearch;
}

export interface HomeCategoryItem {
  value: string;
  label: string;
  tours_count: number;
}

export interface HomeCategories {
  total: number;
  items: HomeCategoryItem[];
}

/** A landmark / notable-figure card in the "explore cities" section. */
export interface HighlightItem {
  id: number;
  kind?: Labeled;
  category?: Labeled;
  title: string;
  description?: string | null;
  image: string;
  rating?: number | string | null;
  price?: number | string | null;
  available_on?: string | null;
  region_id?: number | null;
  guide?: { id: number; name: string; photo: string } | null;
}

export interface HomeCityHighlights {
  regions: { id: number; name: string; counts?: { landmark: number; figure: number } }[];
  kinds: Labeled[];
  categories: Labeled[];
  selected_region_id: number | null;
  items: HighlightItem[];
}

export interface HomeHowStep {
  title: string;
  /** The API may name the body `desc` or `description`. */
  desc?: string;
  description?: string;
}

export interface HomeHowItWorks {
  title?: string;
  subtitle?: string;
  steps: HomeHowStep[];
}

export interface HomeGuide {
  id: number;
  user_id?: number;
  name: string;
  title?: string | null;
  city?: string | null;
  photo: string;
  rating?: number | null;
}

export interface HomeTestimonial {
  name: string;
  role?: string | null;
  text: string;
  image: string;
}

export interface HomeFaqItem {
  question: string;
  answer: string;
}

export interface HomeJoinCard {
  type: "guide" | "company" | string;
  eyebrow?: string | null;
  title: string;
  subtitle?: string | null;
  benefits?: string[];
  button?: string | null;
  /** Route the registration starts from, e.g. "/register?as=guide". */
  registration?: string | null;
}

/** `footer` section of GET /api/v1/tours/home. `null` values = hide the item. */
export interface HomeFooter {
  contact?: {
    phone?: string | null;
    whatsapp?: string | null;
    email?: string | null;
    working_hours?: string | null;
    tourism_license_number?: string | null;
    app_store_url?: string | null;
    google_play_url?: string | null;
  } | null;
  /** Either a `{ platform: url }` map or a list of links. */
  social?:
    | Record<string, string | null>
    | { platform?: string; name?: string; url?: string | null; link?: string | null }[]
    | null;
  newsletter?: unknown;
}

/** Full payload of GET /api/v1/tours/home (`data`). */
/** Only the part of `planner` the home page reads: city → region lookup. */
export interface HomePlannerDestinations {
  regions?: { id: number; name: string }[];
  cities?: { id: number; name: string; region_id: number }[];
}

export interface ToursHome {
  hero?: HomeHero;
  planner?: { destinations?: HomePlannerDestinations; [key: string]: unknown };
  categories?: HomeCategories;
  featured_tours?: TourCardData[];
  /** "Tours around the world" — requested in BACKEND_REQUESTS.md #25. */
  international_tours?: TourCardData[];
  city_highlights?: HomeCityHighlights;
  how_it_works?: HomeHowItWorks;
  guides?: HomeGuide[];
  testimonials?: HomeTestimonial[];
  faq?: HomeFaqItem[];
  join?: HomeJoinCard[];
  footer?: HomeFooter | null;
}

// --- Tour related content (GET /api/v1/tours/{id}/related) ----------------
// Every list is scoped to the tour's city and capped at 8 items; an empty list
// means "hide that section". `accommodations` reuse the network workspace card
// and `exhibitions` the network exhibition card — neither shape is documented
// in the collection, so both are typed loosely and mapped defensively.

/** A workspace / accommodation card as the network endpoints return it. */
export interface ApiWorkspaceCard {
  id: number;
  name?: string | null;
  title?: string | null;
  image?: string | null;
  images?: (string | { id?: number; image: string })[] | null;
  location?: string | null;
  address?: string | null;
  city?: string | { id: number; name: string } | null;
  price?: number | string | null;
  type?: string | Labeled | null;
  services?: (string | { id?: number; name: string })[] | null;
  [key: string]: unknown;
}

/** An exhibition card as the network endpoints return it. */
export interface ApiExhibitionCard {
  id: number;
  name?: string | null;
  title?: string | null;
  description?: string | null;
  desc?: string | null;
  bio?: string | null;
  image?: string | null;
  /** Human-readable venue, e.g. "مركز جدة للمعارض والفعاليات". */
  address?: string | null;
  /** Often a Google Maps URL, not a name — see placeLabel(). */
  location?: string | null;
  city?: string | { id: number; name: string } | null;
  price?: number | string | null;
  type?: string | Labeled | null;
  category?: string | Labeled | null;
  [key: string]: unknown;
}

export interface TourRelated {
  city: { id: number; name: string } | null;
  guides: HomeGuide[];
  accommodations: ApiWorkspaceCard[];
  city_tours: TourCardData[];
  exhibitions: ApiExhibitionCard[];
}

/** One review as GET/POST tours/{id}/reviews return it. */
export interface TourReviewItem {
  id: number;
  rating: number;
  comment?: string | null;
  created_at: string;
  user?: { id: number; name: string; image?: string | null };
}

export interface TourReviewSummary {
  average: number | null;
  count: number;
  distribution?: Record<string, number>;
}

/** Business sector a platform partner belongs to (home "partners" section). */
export type PartnerCategory =
  | "hotels"
  | "transport"
  | "aviation"
  | "travel_agencies"
  | "camping_gear"
  | "caravans"
  | "local_gifts";

/** A partner brand shown in the home "partners" logo wall. */
export interface Partner {
  id: string;
  /** Brand name, used as the logo's alt text. */
  name: { ar: string; en: string };
  category: PartnerCategory;
  logo: string;
}
