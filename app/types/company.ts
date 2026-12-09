// Domain models for the tourism-company dashboard (`/company/**`).
// Shapes are API-ready: the demo composables return exactly these, so wiring a
// real endpoint later only swaps the data source, never the components.

/** Tint of a soft status pill. */
export type BadgeTone = "success" | "danger" | "warning" | "info" | "accent" | "teal" | "purple" | "neutral";

/** Color of a KPI value. */
export type StatTone = "teal" | "purple" | "success" | "info" | "accent" | "danger" | "default";

/** A KPI tile. */
export interface CompanyStat {
  key: string;
  value: string;
  label?: string;
  caption?: string;
  tone?: StatTone;
}

/** A soft status pill (label + tone). */
export interface CompanyStatus {
  label: string;
  tone: BadgeTone;
}

/* ---------------------------------------------------------------- Requests */

export type RequestStatus = "new" | "offered" | "accepted" | "closed";

/** A customer trip request matched to the company. */
export interface CustomerRequest {
  id: string;
  /** Short public reference, e.g. "RQ-0418". */
  ref: string;
  status: RequestStatus;
  /** "العلا · مجموعة · 8 أشخاص". */
  title: string;
  dates: string;
  budget: string;
  /** "إقامة · مواصلات · مرشد". */
  services: string;
  /** Hours left to send an offer — drives the countdown tone. */
  hoursLeft: number;
  /** Match score 0–100. */
  match: number;
}

/* ------------------------------------------------------------------- Offer */

/** One line of the customer's original request (icon + text). */
export interface RequestFact {
  icon: string;
  text: string;
}

export interface OfferStay {
  name: string;
  meta: string;
  rating: number;
}

/** An optional add-on supplied by a platform partner. */
export interface PlatformService {
  id: string;
  title: string;
  meta: string;
  /** Extra per-group price; omitted when it is already included. */
  price?: number;
}

export interface OfferForm {
  price: number;
  dates: string;
  deposit: number;
  validity: string;
  days: string[];
  includes: string[];
  services: string[];
  cancellation: string;
  refund: string;
  message: string;
}

export interface OfferDraft {
  requestRef: string;
  title: string;
  travelers: number;
  facts: RequestFact[];
  stay: OfferStay;
  services: PlatformService[];
  form: OfferForm;
}

/* ----------------------------------------------------------------- Booking */

export type StepState = "done" | "current" | "upcoming";

export interface BookingStep {
  key: string;
  label: string;
  caption: string;
  state: StepState;
}

export interface BookingTask {
  id: string;
  title: string;
  detail: string;
  done: boolean;
}

export interface Booking {
  id: string;
  ref: string;
  title: string;
  /** "حجز #BK-0418 · من الطلب #RQ-0418 · …" */
  meta: string;
  status: CompanyStatus;
  steps: BookingStep[];
  tasks: BookingTask[];
  program: string[];
  total: number;
  depositRate: number;
  customer: { name: string; phone: string; contact: string };
}

/* --------------------------------------------------------------- Travelers */

export interface Traveler {
  index: number;
  name: string | null;
  category: string;
  /** ID uploaded? `null` when the row is still empty. */
  idUploaded: boolean | null;
  phone: string | null;
  needs: string | null;
  room: string | null;
  complete: boolean;
}

/* ---------------------------------------------------------------- Payments */

export type PaymentStatus = "held" | "available" | "refunded" | "transferred";

export interface PaymentTxn {
  id: string;
  date: string;
  booking: string;
  customer: string;
  amount: number;
  /** Marks a deposit-only amount. */
  isDeposit?: boolean;
  /** `null` for refunds (no commission / net). */
  commission: number | null;
  net: number | null;
  status: PaymentStatus;
}

/* ----------------------------------------------------------------- Reports */

export type ReportPeriod = "30d" | "quarter" | "year";

export interface TourReport {
  id: string;
  name: string;
  bookings: number;
  /** 0–100. */
  occupancy: number;
  revenue: number;
  rating: number;
  cancellations: number;
}

export interface ReportInsight {
  key: string;
  tone: "success" | "warning";
  icon: string;
  title: string;
  body: string;
}

/* ---------------------------------------------------- Listing (tour / exp) */

export type ListingKind = "tour" | "experience";

export interface ChoiceOption {
  value: string;
  label: string;
}

export interface ReadinessItem {
  key: string;
  label: string;
  done: boolean;
}

export interface ProgramStop {
  id: string;
  time: string;
  name: string;
  tag: string;
  /** Stops supplied by a platform partner get a purple tag. */
  platform?: boolean;
}

export interface TourDate {
  id: string;
  date: string;
  seats: number;
  price: number;
}
