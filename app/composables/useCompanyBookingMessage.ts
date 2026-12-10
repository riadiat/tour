/**
 * Message the customer of a booking from the company dashboard.
 *
 *   POST company/bookings/{code}/messages { text } 🔒 (2–500 characters;
 *   backend reply 2026-12-09 §5.2) → 201 { code, sent: true }
 *     A customer with an account gets a notification + email; a guest
 *     booking gets the email only.
 *     422 reason=no_contact   no account and no email on the booking
 *     503 reason=send_failed  NOT delivered: show an error
 *     429                     10 a minute
 */
export function useCompanyBookingMessage() {
  const api = useApi();
  const { t } = useI18n();
  const sending = ref(false);

  /** Resolves with `null` when sent, or the message to show. */
  async function send(code: string, text: string): Promise<string | null> {
    sending.value = true;
    try {
      await api(`company/bookings/${encodeURIComponent(code)}/messages`, { method: "POST", body: { text } });
      return null;
    } catch (e) {
      const throttled = rateLimitMessage(e, t);
      if (throttled) return throttled;
      const { reason, message, fields } = parseAuthError(e);
      if (reason === "no_contact") return t("company.booking.message.no_contact");
      if (reason === "send_failed") return t("company.booking.message.send_failed");
      return fields.text || message || t("company.booking.message.error");
    } finally {
      sending.value = false;
    }
  }

  return { sending, send };
}
