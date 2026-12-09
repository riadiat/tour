/**
 * Newsletter subscription: POST /api/v1/newsletter { email } through the shared
 * client (baseURL = /api/v1). 422 = invalid or already subscribed
 * (`errors.email`), 409 = duplicate, 429 after 5/min per IP.
 *
 * Owns only the request/state; the form markup lives in `FooterNewsletter`.
 */
export type NewsletterStatus = "success" | "invalid" | "duplicate" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useNewsletterSubscribe() {
  const { t } = useI18n();
  const api = useApi();

  const email = ref("");
  const pending = ref(false);
  const status = ref<NewsletterStatus | null>(null);
  /** The backend's own (localized) message, when it sends one. */
  const serverMessage = ref<string | null>(null);

  const message = computed(() =>
    status.value ? serverMessage.value || t(`footer.newsletter.${status.value}`) : null
  );

  function setResult(next: NewsletterStatus | null, msg: string | null = null) {
    status.value = next;
    serverMessage.value = msg;
  }

  function handleError(err: unknown) {
    const throttled = rateLimitMessage(err, t);
    if (throttled) return setResult("error", throttled);

    const { status: code, fields } = parseAuthError(err);
    if (code === 409) return setResult("duplicate");
    // Laravel validation: bad format or already subscribed (unique rule) —
    // both arrive as `errors.email`; show the server's wording.
    if (code === 422) return setResult("invalid", fields.email || null);
    setResult("error");
  }

  async function subscribe() {
    if (pending.value) return;
    const value = email.value.trim();
    if (!EMAIL_RE.test(value)) return setResult("invalid");

    pending.value = true;
    setResult(null);
    try {
      await api("newsletter", { method: "POST", body: { email: value } });
      setResult("success");
      email.value = "";
    } catch (err) {
      handleError(err);
    } finally {
      pending.value = false;
    }
  }

  return { email, pending, status, message, subscribe };
}
