import type { BadgeTone, CompanyStat } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

/**
 * Customers who booked with the company (`/company/customers`).
 *
 *   GET company/customers 🔒 (backend reply §7). Item fields aren't
 *   documented, so they're read defensively (BACKEND_REQUESTS.md #24).
 *   Phones may arrive masked: messaging is offered only for a full number.
 */
export type CustomerType = "individual" | "family" | "company";
export type CustomerFilter = CustomerType | "all" | "returning";

export interface CompanyCustomerRow {
  id: string;
  name: string;
  city: string;
  avatar: string;
  type: CustomerType | null;
  typeLabel: string;
  trips: number | null;
  lastTrip: string;
  spent: number | null;
  rating: number | null;
  phone: string;
  /** wa.me link when the full number is shared, else "". */
  chat: string;
  isNew: boolean;
}

export const CUSTOMER_TYPE_TONES: Record<CustomerType, BadgeTone> = {
  individual: "info",
  family: "purple",
  company: "accent",
};

const TYPE_CODES: Record<string, CustomerType> = {
  individual: "individual",
  single: "individual",
  person: "individual",
  solo: "individual",
  family: "family",
  families: "family",
  company: "company",
  corporate: "company",
  organization: "company",
  entity: "company",
  group: "company",
};

export function useCompanyCustomers() {
  const { t, locale } = useI18n();
  const { number, sar } = useMoney();
  const filter = ref<CustomerFilter>("all");
  const search = ref("");
  const q = useDebouncedSearch(search);

  // The tabs here are customer types, not statuses: → ?type= (or
  // ?returning=1); search → ?q=. The server filters and pages.
  const list = useCompanyList("customers", "company/customers", ["customers"], () => ({
    type: filter.value === "all" || filter.value === "returning" ? undefined : filter.value,
    returning: filter.value === "returning" ? "1" : undefined,
    q: q.value,
  }));

  const monthYear = (d: Date) => formatDisplayDate(d, locale.value, { month: "long", year: "numeric", numberingSystem: "latn" });

  function toRow(c: RawRecord): CompanyCustomerRow {
    const user = rawObj(c.user) ?? {};
    const city = rawObj(c.city) ?? {};
    const last = rawObj(c.last_trip) ?? rawObj(c.last_booking) ?? {};
    const [typeCode, typeLabel] = rawCode(c.type ?? c.customer_type ?? c.category);
    const type = TYPE_CODES[typeCode] ?? null;

    const lastTour = rawText(rawObj(last.tour)?.title ?? last.tour_title ?? last.title, locale.value);
    const lastAt = rawStr(last.date_from, last.date, c.last_trip_date, c.last_booking_at);
    const lastDate = lastAt && !Number.isNaN(new Date(lastAt).getTime()) ? monthYear(new Date(lastAt)) : lastAt;

    const rawPhone = rawStr(c.phone, user.phone, c.mobile);
    const masked = /[x*•]/i.test(rawPhone);
    const phone = masked ? rawPhone : formatPhone(rawStr(c.phone_code, user.phone_code), rawPhone);
    const created = new Date(rawStr(c.created_at, c.first_booking_at));
    const now = new Date();

    return {
      id: rawStr(c.id, user.id, c.email),
      name: rawStr(c.name, user.name, c.customer_name),
      city: rawText(city.name, locale.value) || rawStr(c.city_name, typeof c.city === "string" ? c.city : ""),
      avatar: rawStr(c.image, user.image, c.avatar),
      type,
      typeLabel: typeLabel || (type ? t(`company.customers.types.${type}`) : ""),
      trips: rawNum(c.trips_count, c.bookings_count, c.bookings, c.trips),
      lastTrip: [lastTour, lastDate].filter(Boolean).join(" · "),
      spent: rawNum(c.total_spent, c.total, c.spent, c.total_spend),
      rating: rawNum(c.rating, c.avg_rating),
      phone,
      chat: !masked && phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : "",
      isNew: !Number.isNaN(created.getTime()) && created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear(),
    };
  }

  const rows = computed(() => list.items.value.map(toRow).filter((r) => r.name));

  // Server-paged results are already filtered; a whole list is filtered here.
  const filtered = computed(() => {
    if (list.meta.value) return rows.value;
    const q = search.value.trim().toLowerCase();
    return rows.value.filter(
      (r) =>
        (filter.value === "all" ||
          (filter.value === "returning" ? (r.trips ?? 0) > 1 : r.type === filter.value)) &&
        (!q || r.name.toLowerCase().includes(q) || r.phone.includes(q))
    );
  });

  const { visible, pager } = useCompanyPager(filtered, list);

  const stats = computed<CompanyStat[]>(() => {
    const s = list.stats.value ?? {};
    const all = rows.value;
    const total = rawNum(s.total, s.customers) ?? (list.meta.value?.total || all.length);
    const returningShare = all.length ? (all.filter((r) => (r.trips ?? 0) > 1).length / all.length) * 100 : null;
    const spends = all.map((r) => r.spent).filter((n): n is number => n != null);
    const avg = rawNum(s.avg_spend, s.average_spend) ?? (spends.length ? spends.reduce((a, b) => a + b, 0) / spends.length : null);
    const returning = rawNum(s.returning_rate, s.returning_percent) ?? returningShare;
    return [
      { key: "total", value: number(total), caption: t("company.customers.stats.total"), tone: "info" },
      { key: "returning", value: returning == null ? "—" : `${Math.round(returning)}%`, caption: t("company.customers.stats.returning"), tone: "success" },
      { key: "new", value: number(rawNum(s.new_this_month, s.new) ?? all.filter((r) => r.isNew).length), caption: t("company.customers.stats.new"), tone: "accent" },
      { key: "avg", value: avg == null ? "—" : sar(Math.round(avg)), caption: t("company.customers.stats.avg"), tone: "purple" },
    ];
  });

  return { ...list, rows, filtered, visible, pager, stats, filter, search };
}
