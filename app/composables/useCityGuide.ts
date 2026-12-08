/**
 * City-guide sales page (`/cities/[id]/guide`), from the live API (shapes
 * checked 2026-12-07):
 *
 *   GET tours/regions/{id}             → { id, name, … }      (404 → unknown city)
 *   GET tours/regions/{id}/city-guide  → the guide product      (404 → no guide)
 *
 * Only returned values are shown. `pages`, `rating` and `discount` are `null`
 * for now (backend reply §1.4) and their UI hides instead of inventing a value.
 *
 * Buying goes through `useCityGuidePurchase` (gateway hand-off); the success
 * page (`/cities/[id]/guide/success?order=…`) reads the real order through
 * `useCityGuideOrder`.
 */

export interface CityGuideContent {
  title: string;
  desc: string | null;
}

/** GET tours/regions/{id}/city-guide → data */
export interface ApiCityGuide {
  id: number;
  title: string;
  year: number | null;
  pages: number | null;
  price: number | null;
  currency: string | null;
  rating: number | null;
  buyers_count: number | null;
  contents: CityGuideContent[];
  preview_images: string[];
  discount: { percent: number; code?: string | null } | null;
}

export interface CityGuide extends ApiCityGuide {
  /** Region id (route param) — links back to the city page. */
  regionId: string;
  /** City / region display name. */
  name: string;
}

/**
 * GET tours/city-guide-orders/{order_number} 🔒 → data.
 *
 * Only `order_number`, `status.value` ("paid" once the gateway confirms) and
 * `download_url` (null until paid) are documented (tours-website-frontend.md
 * §1.4). Everything else is optional: the success page hides whatever the API
 * doesn't send and falls back to the guide product for title/price/discount.
 */
export interface ApiCityGuideOrder {
  order_number: string;
  status: { value: string; label?: string } | null;
  download_url: string | null;
  total?: number | null;
  amount?: number | null;
  price?: number | null;
  currency?: string | null;
  downloads_left?: number | null;
  download_limit?: number | null;
  discount?: { percent: number; code?: string | null } | null;
}

export type CityGuidePaymentMethod = "apple_pay" | "mada" | "card" | "tamara";
export const CITY_GUIDE_PAYMENT_METHODS: CityGuidePaymentMethod[] = ["apple_pay", "mada", "card", "tamara"];

/** Cookie holding the last order number per region (gateway-return fallback). */
export const cityGuideOrderCookie = (regionId: string) => `city_guide_order_${regionId}`;

/**
 * POST tours/regions/{id}/city-guide/purchase 🔒, body `{ payment_method }`
 * → `{ data: order, payment: { url, checkout } | null }`.
 *
 * `return_url` is sent too (BACKEND_REQUESTS.md #3 asks the backend to honour
 * it); the order number is also kept in a cookie so the success page finds it
 * when the gateway doesn't send the buyer back with `?order=`.
 */
export function useCityGuidePurchase(regionIdSource: MaybeRefOrGetter<string>) {
  const api = useApi();
  const localePath = useLocalePath();
  const requestURL = useRequestURL();
  // Created at setup: useCookie needs the Nuxt context, which an await can lose.
  const orderCookie = useCookie<string | null>(cityGuideOrderCookie(toValue(regionIdSource)), {
    maxAge: 60 * 60 * 24 * 7,
  });

  async function purchase(method: CityGuidePaymentMethod) {
    const regionId = toValue(regionIdSource);
    const successPath = localePath(`/cities/${regionId}/guide/success`);
    const res = await api<{
      data: ApiCityGuideOrder;
      payment: { url?: string | null } | null;
    }>(`tours/regions/${regionId}/city-guide/purchase`, {
      method: "POST",
      body: {
        payment_method: method,
        return_url: `${requestURL.origin}${successPath}`,
      },
    });

    const orderNumber = res.data.order_number;
    orderCookie.value = orderNumber;

    if (res.payment?.url) {
      // Hand off to the payment gateway.
      if (!import.meta.server) window.location.href = res.payment.url;
      return;
    }
    // Nothing to pay at the gateway: go straight to the order.
    await navigateTo(`${successPath}?order=${encodeURIComponent(orderNumber)}`);
  }

  return { purchase };
}

/** Documented cap on PDF downloads per order (then `422 reason=download_limit`). */
export const CITY_GUIDE_DOWNLOAD_LIMIT = 5;

/** The order behind the success page, plus its PDF download. */
export function useCityGuideOrder(orderNumber: MaybeRefOrGetter<string>) {
  const api = useApi();

  const isNotFound = (err: unknown) => {
    const e = err as { status?: number; statusCode?: number };
    return (e?.status ?? e?.statusCode) === 404;
  };

  const result = useAsyncData<ApiCityGuideOrder | null>(
    () => `city-guide-order-${toValue(orderNumber) || "none"}`,
    async () => {
      const no = toValue(orderNumber);
      if (!no) return null;
      try {
        const res = await api<{ data: ApiCityGuideOrder | null }>(
          `tours/city-guide-orders/${encodeURIComponent(no)}`
        );
        return res.data ?? null;
      } catch (err) {
        // 404 also means "not yours" (backend convention).
        if (isNotFound(err)) return null;
        throw err;
      }
    },
    { watch: [() => toValue(orderNumber)] }
  );

  /**
   * Download the PDF (token-protected Blob). Resolves to `"limit"` when the
   * download cap is used up, `"failed"` on any other error, `"ok"` otherwise.
   */
  async function download(filename: string): Promise<"ok" | "limit" | "failed"> {
    if (import.meta.server) return "failed";
    const no = toValue(orderNumber);
    try {
      const blob = await api<Blob>(
        `tours/city-guide-orders/${encodeURIComponent(no)}/download`,
        { responseType: "blob" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      return "ok";
    } catch (err) {
      const e = err as { status?: number; data?: unknown };
      // A blob request's error body may arrive as a Blob; read it to find `reason`.
      let body = e?.data as { data?: { reason?: string } } | Blob | undefined;
      if (body instanceof Blob) {
        try {
          body = JSON.parse(await body.text());
        } catch {
          body = undefined;
        }
      }
      const reason = (body as { data?: { reason?: string } } | undefined)?.data?.reason;
      return e?.status === 422 && reason === "download_limit" ? "limit" : "failed";
    }
  }

  // Object.assign keeps the AsyncData promise awaitable for SSR.
  return Object.assign(result, { download });
}

export function useCityGuide(id: MaybeRefOrGetter<string>) {
  const api = useApi();
  const { locale } = useI18n();

  const isNotFound = (err: unknown) => {
    const e = err as { status?: number; statusCode?: number };
    return (e?.status ?? e?.statusCode) === 404;
  };

  return useAsyncData<CityGuide | null>(
    () => `city-guide-${toValue(id)}-${locale.value}`,
    async () => {
      const regionId = toValue(id);
      try {
        const [region, product] = await Promise.all([
          api<{ data: { id: number; name: string } }>(`tours/regions/${regionId}`),
          api<{ data: ApiCityGuide | null }>(`tours/regions/${regionId}/city-guide`),
        ]);
        if (!region.data || !product.data) return null;
        return {
          ...product.data,
          contents: product.data.contents ?? [],
          preview_images: product.data.preview_images ?? [],
          regionId,
          name: region.data.name,
        };
      } catch (err) {
        if (isNotFound(err)) return null;
        throw err;
      }
    },
    { watch: [() => toValue(id), locale] }
  );
}
