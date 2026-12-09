/**
 * Keep a "waiting for the emailed code" step alive across a page reload.
 *
 * The OTP pages (/login email code, /forgot-password) live in component state,
 * so a reload used to drop the user back on the email form while the code was
 * already in their inbox. They now save `{ email, step, sentAt }` here and
 * restore it on mount; `sentAt` keeps the resend countdown accurate.
 *
 * sessionStorage (per tab, gone when the tab closes), client only. An entry
 * expires with the code itself (`ttl`, 15 minutes by default). Pages clear it
 * after a successful verification and on "تعديل البريد".
 * (/register/visitor keeps its own equivalent, which also stores the name.)
 */
export interface PendingCodeStep<S extends string = string> {
  email: string;
  step: S;
  /** `Date.now()` when the code was sent (or the step was entered). */
  sentAt: number;
  /** Seconds the entry stays valid. */
  ttl: number;
}

const DEFAULT_TTL = 15 * 60;

export function usePendingCodeStep<S extends string>(key: string) {
  const storageKey = `pending_code:${key}`;

  function load(): PendingCodeStep<S> | null {
    if (!import.meta.client) return null;
    try {
      const v = JSON.parse(sessionStorage.getItem(storageKey) ?? "null") as PendingCodeStep<S> | null;
      if (v?.email && v.step && Date.now() - v.sentAt < (v.ttl || DEFAULT_TTL) * 1000) return v;
    } catch {
      // Corrupt entry: drop it below.
    }
    clear();
    return null;
  }

  function save(email: string, step: S, opts: { sentAt?: number; ttl?: number } = {}) {
    if (!import.meta.client) return;
    const value: PendingCodeStep<S> = {
      email,
      step,
      sentAt: opts.sentAt ?? Date.now(),
      ttl: opts.ttl || DEFAULT_TTL,
    };
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Storage full / disabled (private mode): the flow still works, it just
      // won't survive a reload.
    }
  }

  function clear() {
    if (!import.meta.client) return;
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }

  /** Seconds left of a `cooldown` that started at `sentAt` (never negative). */
  function remaining(sentAt: number, cooldown: number) {
    return Math.max(0, Math.round(cooldown - (Date.now() - sentAt) / 1000));
  }

  return { load, save, clear, remaining };
}
