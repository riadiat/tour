import type { TourCardData } from "~/types";

/**
 * Maps an API tour card (`tours/schedule`, `tours/{id}/related → city_tours`)
 * onto <TourScheduleCard>'s props, so every list renders the same card.
 *
 * Per the design: the line under the title reads "duration · category" for
 * in-person tours and "online meetup · duration" for online ones, and the third
 * meta row shows the seats left (or "live online session").
 */
export function useTourScheduleCardProps() {
  const { t, locale } = useI18n();
  const localePath = useLocalePath();

  // Gregorian with Latin digits in both locales, as in the design.
  function formatDate(value?: string | null) {
    return formatDisplayDate(value, locale.value);
  }

  return function toCardProps(tour: TourCardData) {
    const online = tour.attendance?.value === "online";
    const category = typeof tour.category === "string" ? tour.category : tour.category?.label;
    const subtitleParts = online
      ? [t("tours.card.online_meeting"), tour.duration]
      : [tour.duration, category];
    const subtitle = subtitleParts.filter(Boolean).join(" · ") || tour.subtitle || undefined;

    let seatsLabel = "";
    if (online) seatsLabel = t("tours.card.online_session");
    else if (tour.seats_remaining != null) {
      seatsLabel = t("tours.card.seats_left", { count: tour.seats_remaining }, tour.seats_remaining);
    }

    return {
      id: tour.id,
      image: tour.image,
      title: tour.title,
      subtitle,
      badge: tour.attendance?.label ?? "",
      badgeTone: (online ? "online" : "inperson") as "online" | "inperson",
      date: formatDate(tour.date_from),
      location: tour.location ?? "",
      seatsLabel,
      description: tour.description ?? "",
      price: Number(tour.price) || 0,
      favorite: !!tour.is_favorite,
      to: localePath(`/tours/${tour.id}`),
    };
  };
}
