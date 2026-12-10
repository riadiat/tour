import type { CompanyStat, PaymentStatus, PaymentTxn } from "~/types/company";
import type { RawRecord } from "~/utils/raw";

const STATUS_CODES: Record<string, PaymentStatus> = {
  held: "held",
  pending: "held",
  on_hold: "held",
  available: "available",
  ready: "available",
  released: "available",
  transferred: "transferred",
  paid_out: "transferred",
  paid: "transferred",
  completed: "transferred",
  refunded: "refunded",
  refund: "refunded",
};

/**
 * Company payouts overview (`/company/payments`): balance tiles and the
 * transaction ledger.
 *
 *   GET company/payments 🔒 → data[] + meta (paginated; empty today).
 *
 * Read defensively until the shape is documented: `totals { held, available,
 * transferred }` and `commission_rate` may sit at the root, in `meta` or in
 * `data`; a missing value shows "—". Items: `{ id, date, booking_code,
 * customer_name, amount, is_deposit, platform_fee, net, payout_status }`.
 * Payout requests have no endpoint (company/payouts is 404), so none is offered.
 */
export function useCompanyPayments() {
  const { t, locale } = useI18n();
  const { sar } = useMoney();
  const list = useCompanyList("payments", "company/payments", ["payments", "transactions"]);

  const root = computed(() => rawObj(list.raw.value) ?? {});
  const totals = computed<RawRecord>(
    () =>
      rawObj(root.value.totals) ??
      rawObj(rawObj(root.value.meta)?.totals) ??
      rawObj(rawObj(root.value.data)?.totals) ??
      list.stats.value ??
      {}
  );

  const stats = computed<CompanyStat[]>(() => {
    const s = totals.value;
    const money = (v: number | null) => (v == null ? "—" : sar(v));
    const rate = rawNum(
      root.value.commission_rate,
      rawObj(root.value.meta)?.commission_rate,
      rawObj(root.value.data)?.commission_rate,
      s.commission_rate
    );
    return [
      { key: "held", value: money(rawNum(s.held)), caption: t("company.payments.stats.held"), tone: "info" },
      { key: "available", value: money(rawNum(s.available)), caption: t("company.payments.stats.available"), tone: "success" },
      { key: "transferred", value: money(rawNum(s.transferred)), caption: t("company.payments.stats.transferred"), tone: "teal" },
      {
        key: "commission",
        // 0.15 and 15 both mean 15%.
        value: rate == null ? "—" : `${Math.round((rate <= 1 ? rate * 100 : rate) * 10) / 10}%`,
        caption: t("company.payments.stats.commission"),
        tone: "purple",
      },
    ];
  });

  function toTxn(p: RawRecord): PaymentTxn {
    const booking = rawObj(p.booking) ?? {};
    const customer = rawObj(p.customer) ?? rawObj(booking.customer) ?? {};
    const date = rawStr(p.date, p.paid_at, p.created_at);
    const [code] = rawCode(p.payout_status ?? p.status);
    return {
      id: rawStr(p.id, p.reference),
      date: date ? formatDisplayDate(date, locale.value) : "",
      booking: rawStr(p.booking_code, booking.code, booking.reference, p.booking_id),
      customer: rawStr(p.customer_name, customer.name),
      amount: rawNum(p.amount, p.total) ?? 0,
      isDeposit: p.is_deposit === true || p.is_deposit === 1,
      commission: rawNum(p.platform_fee, p.commission),
      net: rawNum(p.net, p.net_amount),
      status: STATUS_CODES[code] ?? "held",
    };
  }

  const transactions = computed(() => list.items.value.map(toTxn).filter((x) => x.id));
  const { visible, pager } = useCompanyPager(transactions, list);

  return { ...list, stats, transactions, visible, pager };
}
