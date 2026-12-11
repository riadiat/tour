/**
 * The signed-in guide's bank account (settings → bank card).
 *
 *   GET tours/guide/bank-account 🔒 (backend reply 2026-12-09b §2.2) →
 *     { data: { bank { id, name }, iban, holder_name } | null }
 *   PUT tours/guide/bank-account 🔒 { bank_id, iban, holder_name } →
 *     the same shape, saved. One account per guide: sending again updates it.
 *     422 when the bank is unknown, the IBAN is invalid, or the IBAN belongs
 *     to another account.
 *   GET user/banks → the bank list.
 *
 * IBAN: Saudi, `SA` + 22 digits. The API accepts spaces and lower case and
 * normalizes them; the form does the same before validating.
 *
 * Until the endpoint is deployed it answers 404: `available` is false and the
 * card keeps its "coming soon" note instead of a form that can't save.
 */
type Raw = Record<string, unknown>;

export interface GuideBankAccount {
  bankId: string;
  bankName: string;
  iban: string;
  holderName: string;
}

export type BankOption = { id: string; name: string };

const obj = (v: unknown): Raw | null => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : null);
const str = (...values: unknown[]) => {
  for (const v of values) {
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return "";
};

/** "sa03 8000 …" → "SA0380000…". */
export const normalizeIban = (v: string) => v.replace(/\s+/g, "").toUpperCase();
export const SAUDI_IBAN = /^SA\d{22}$/;

/** "SA0380000000608010167519" → "SA03 8000 0000 6080 1016 7519". */
export const formatIban = (v: string) => normalizeIban(v).replace(/(.{4})(?=.)/g, "$1 ");

function toAccount(res: unknown): GuideBankAccount | null {
  const root = obj(res);
  const d = root && "data" in root ? obj(root.data) : root;
  if (!d) return null;
  const bank = obj(d.bank);
  const iban = str(d.iban);
  if (!iban) return null;
  return {
    bankId: str(bank?.id, d.bank_id),
    bankName: str(bank?.name, d.bank_name),
    iban,
    holderName: str(d.holder_name, d.account_name),
  };
}

/** The guide's account (tours/guide/bank-account). */
export function useGuideBankAccount() {
  return useBankAccount("tours/guide/bank-account", "guide-bank-account", () =>
    clearNuxtData((key) => key.startsWith("guide-payouts-"))
  );
}

/**
 * The company's account (company/bank-account, company-cycle doc §5): same
 * service and rules as the guide's; opens before approval too. PUT takes
 * `account_name` (or `holder_name`), 3–150 characters.
 */
export function useCompanyBankAccount() {
  return useBankAccount("company/bank-account", "company-bank-account");
}

/**
 * GET/PUT one bank-account endpoint. `holder_name` and `account_name` are
 * both sent: each endpoint reads the name it knows.
 */
export function useBankAccount(endpoint: string, key: string, onSaved?: () => void) {
  const api = useApi();
  const { locale } = useI18n();

  const request = useAsyncData(
    key,
    async () => {
      try {
        return { available: true, account: toAccount(await api<unknown>(endpoint)) };
      } catch (e) {
        if (parseAuthError(e).status === 404) return { available: false, account: null };
        throw e;
      }
    },
    { server: false }
  );

  const banks = useAsyncData(
    () => `banks-${locale.value}`,
    async () => {
      const res = obj(await api<unknown>("user/banks").catch(() => null));
      const list = (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []) as unknown[];
      return list
        .map(obj)
        .filter((b): b is Raw => !!b)
        .map((b) => ({ id: str(b.id), name: str(b.name, b.title) }))
        .filter((b) => b.id && b.name);
    },
    { server: false, watch: [locale], default: () => [] as BankOption[] }
  );

  const saving = ref(false);
  async function save(p: { bankId: string; iban: string; holderName: string }) {
    saving.value = true;
    try {
      const name = p.holderName.trim();
      const res = await api<unknown>(endpoint, {
        method: "PUT",
        body: { bank_id: Number(p.bankId), iban: normalizeIban(p.iban), holder_name: name, account_name: name },
      });
      const saved = toAccount(res);
      if (saved) request.data.value = { available: true, account: saved };
      else await request.refresh();
      // e.g. the guide's payouts card reads `has_bank_account`.
      onSaved?.();
    } finally {
      saving.value = false;
    }
  }

  return {
    account: computed(() => request.data.value?.account ?? null),
    /** false while the endpoint isn't deployed (404). */
    available: computed(() => request.data.value?.available ?? false),
    loaded: computed(() => request.data.value != null),
    pending: request.pending,
    error: request.error,
    refresh: request.refresh,
    banks: computed(() => banks.data.value),
    saving,
    save,
  };
}
