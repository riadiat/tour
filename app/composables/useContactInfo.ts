/**
 * Official contact details — the single source of truth for the footer,
 * /contact and the legal pages' help box.
 *
 * They come only from `GET tours/home → footer.contact` (admin-managed site
 * settings, shared/deduped fetch via `useToursHome`). Each value is `null`
 * until the admin fills it in, and a `null` value hides its row — no
 * placeholder phone/email/WhatsApp is ever shown.
 */
export interface ContactInfo {
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  hours: string | null;
}

const digitsOf = (v: string) => v.replace(/[^\d+]/g, "");

export function useContactInfo() {
  const { data: home } = useToursHome();

  const info = computed<ContactInfo>(() => {
    const c = home.value?.footer?.contact ?? null;
    return {
      phone: c?.phone || null,
      whatsapp: c?.whatsapp || null,
      email: c?.email || null,
      hours: c?.working_hours || null,
    };
  });

  const links = computed(() => ({
    phone: info.value.phone ? `tel:${digitsOf(info.value.phone)}` : null,
    whatsapp: info.value.whatsapp ? `https://wa.me/${digitsOf(info.value.whatsapp).replace(/^\+/, "")}` : null,
    email: info.value.email ? `mailto:${info.value.email}` : null,
  }));

  const hasAny = computed(() => Object.values(info.value).some(Boolean));

  return { info, links, hasAny };
}
