/**
 * Tour cancellation policies, as the API serves them (QA reply §16):
 * `GET tours/cancellation-policies` (all three) and `GET tours/{id}` →
 * `cancellation_policy` (the tour's own), both in this shape:
 *
 *   { value: "flexible" | "moderate" | "strict", label, summary,
 *     free_cancellation_days: number | null,
 *     tiers: [{ min_days_before, refund_percent }] }
 *
 * A tier refunds `refund_percent` when the booking is cancelled at least
 * `min_days_before` days before the trip; below the smallest tier nothing is
 * refunded.
 */
export interface CancellationTier {
  min_days_before: number;
  refund_percent: number;
}

export interface CancellationPolicy {
  value: string;
  label: string;
  summary?: string | null;
  free_cancellation_days?: number | null;
  tiers?: CancellationTier[] | null;
}

export interface CancellationRow {
  when: string;
  refund: string;
}

type Translate = (key: string, params?: Record<string, unknown> | number, plural?: number) => string;

/**
 * Turn a policy's tiers into table rows, most generous first, ending with the
 * "no refund" row. Empty when the policy has no tiers.
 */
export function cancellationRows(policy: CancellationPolicy | null | undefined, t: Translate): CancellationRow[] {
  const tiers = [...(policy?.tiers ?? [])]
    .filter((x) => Number.isFinite(x.min_days_before) && Number.isFinite(x.refund_percent))
    .sort((a, b) => b.min_days_before - a.min_days_before);
  if (!tiers.length) return [];

  const days = (n: number) => t("legal.refund.days", { count: n }, n);
  const refund = (pct: number) =>
    pct >= 100 ? t("legal.refund.refund_full") : pct > 0 ? t("legal.refund.refund_percent", { percent: pct }) : t("legal.refund.refund_none");

  const rows: CancellationRow[] = tiers.map((tier, i) => {
    const prev = tiers[i - 1];
    if (!prev) return { when: t("legal.refund.when_at_least", { days: days(tier.min_days_before) }), refund: refund(tier.refund_percent) };
    const to = prev.min_days_before - 1;
    return {
      when:
        to <= tier.min_days_before
          ? t("legal.refund.when_exactly", { days: days(tier.min_days_before) })
          : t("legal.refund.when_between", { from: tier.min_days_before, to: days(to) }),
      refund: refund(tier.refund_percent),
    };
  });

  const last = tiers[tiers.length - 1]!;
  if (last.min_days_before > 0 && last.refund_percent > 0) {
    rows.push({ when: t("legal.refund.when_less", { days: days(last.min_days_before) }), refund: refund(0) });
  }
  return rows;
}
