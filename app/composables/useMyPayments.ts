/**
 * "المدفوعات والفواتير" on /profile (tours-website-frontend.md §3.4), 🔒:
 *
 *   GET tours/my/payments                              → one row per booking payment
 *   GET tours/my/payments/{booking_code}/invoice       → the invoice PDF (blob)
 *
 * Row fields (backend reply 2026-12-09 §2): `id`, `booking_code`,
 * `tour_title`, `status { value, label }`, `amount` (number, tax included;
 * the tax is `tax_included`), `currency` (always "SAR"), `paid_at` (ISO 8601),
 * `method { value, label } | null`, `refund_amount`, `refund { amount,
 * refunded_at } | null`, `invoice_url`, `reference`. `per_page` 1–50 (default
 * 12); pagination in `meta`. Bookings only: guidebook purchases live at
 * `GET tours/my/guidebooks`.
 *
 * The invoice is fetched through `useApi()` (the signed-in browser goes
 * through the same-origin proxy that attaches the token) rather than opening
 * `invoice_url`, which needs the bearer the browser can't send.
 */
type Loose = Record<string, unknown>;

export interface MyPayment {
  id: string;
  bookingCode: string;
  title: string;
  status: string;
  /** `paid` | `refunded` | `pending` … (for the pill colour). */
  statusValue: string;
  amount: number | null;
  refundAmount: number | null;
  currency: string;
  /** ISO date/time of the payment, or "". */
  date: string;
  method: string;
  /** The API says an invoice exists for this row. */
  hasInvoice: boolean;
}

function str(...vals: unknown[]): string {
  for (const v of vals) if (v != null && v !== "") return String(v);
  return "";
}
function label(v: unknown): string {
  return v && typeof v === "object" ? str((v as Loose).label, (v as Loose).name, (v as Loose).title) : str(v);
}
function num(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toPayment(r: Loose): MyPayment {
  const status = r.status as Loose | string | null | undefined;
  return {
    id: str(r.id, r.booking_code),
    bookingCode: str(r.booking_code, r.code),
    title: str(r.tour_title, label(r.tour), r.title),
    status: label(status),
    statusValue: String((status && typeof status === "object" ? status.value : status) ?? "").toLowerCase(),
    amount: num(r.amount),
    refundAmount: num(r.refund_amount ?? (r.refund as Loose | null)?.amount),
    currency: str(r.currency, "SAR"),
    date: str(r.paid_at),
    method: label(r.method),
    hasInvoice: !!r.invoice_url,
  };
}

export function useMyPayments() {
  const api = useApi();
  const { locale } = useI18n();

  const { data, status } = useAsyncData<MyPayment[] | null>(
    "my-payments",
    async () => {
      try {
        const res = await api<{ data?: unknown }>("tours/my/payments", { params: { per_page: 50 } });
        const rows = Array.isArray(res?.data) ? (res.data as Loose[]) : [];
        return rows.map(toPayment);
      } catch {
        return null;
      }
    },
    { watch: [locale] }
  );

  const payments = computed(() => data.value ?? []);
  const loading = computed(() => status.value === "pending" && !data.value);
  const loadFailed = computed(() => status.value !== "pending" && data.value === null);

  /** Download the booking's invoice PDF. Throws when the API refuses. */
  async function downloadInvoice(p: MyPayment) {
    const blob = await api<Blob, "blob">(`tours/my/payments/${encodeURIComponent(p.bookingCode)}/invoice`, {
      responseType: "blob",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoice-${p.bookingCode}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  return { payments, loading, loadFailed, downloadInvoice };
}
