/**
 * Payouts for the signed-in guide (the withdraw card on `/guide/earnings`).
 *
 *   GET tours/guide/payouts 🔒 (backend reply 2026-12-09b §1) →
 *     { can_request, message, currency,
 *       totals { earned, paid }, has_bank_account, items[] }
 *
 * Withdrawals aren't open yet: the platform share and payout rules aren't
 * decided, so there's no `POST` and `can_request` is false. The card shows
 * `message` and keeps the button disabled. `earned` is GROSS (before the
 * platform's share), the same figure as `tours/guide/earnings`.
 *
 * Until the endpoint is deployed it answers 404: `payouts` stays `null` and
 * the card falls back to its built-in "not available yet" line.
 */
type Raw = Record<string, unknown>;

export interface GuidePayoutItem {
  id: string;
  date: string;
  amount: number | null;
  status: string;
}

export interface GuidePayouts {
  canRequest: boolean;
  message: string;
  currency: string;
  earned: number | null;
  paid: number | null;
  hasBankAccount: boolean;
  items: GuidePayoutItem[];
}

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);

function str(...values: unknown[]): string {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
}

function num(...values: unknown[]): number | null {
  for (const v of values) {
    const n = typeof v === "string" && v.trim() ? Number(v.replace(/,/g, "")) : v;
    if (typeof n === "number" && Number.isFinite(n)) return n;
  }
  return null;
}

export function useGuidePayouts() {
  const api = useApi();
  const { locale } = useI18n();

  const request = useAsyncData(
    () => `guide-payouts-${locale.value}`,
    // A missing endpoint (404 before deploy) or any failure only hides the
    // figures; the earnings page must not fail because of this card.
    () => api<unknown>("tours/guide/payouts").catch(() => null),
    { watch: [locale] }
  );

  const fmt = (value: string) =>
    formatDisplayDate(value, locale.value, { timeZone: EVENT_TIME_ZONE, numberingSystem: "latn", day: "numeric", month: "long", year: "numeric" });

  const payouts = computed<GuidePayouts | null>(() => {
    const root = obj(request.data.value);
    if (!root) return null;
    const d = obj(root.data) ?? root;
    const totals = obj(d.totals) ?? {};
    const items = (Array.isArray(d.items) ? (d.items as unknown[]) : [])
      .map(obj)
      .filter((x): x is Raw => !!x)
      .map((x, i) => {
        const at = str(x.paid_at, x.date, x.created_at);
        const status = obj(x.status);
        return {
          id: str(x.id, x.reference) || String(i),
          date: at ? fmt(at) : "",
          amount: num(x.amount),
          status: str(status?.label, x.status_label, x.status),
        };
      });
    return {
      canRequest: d.can_request === true,
      message: str(d.message),
      currency: str(d.currency) || "SAR",
      earned: num(totals.earned),
      paid: num(totals.paid),
      hasBankAccount: d.has_bank_account === true,
      items,
    };
  });

  return { payouts, pending: request.pending, refresh: request.refresh };
}
