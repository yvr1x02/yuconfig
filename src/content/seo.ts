import { heroOf, WEEKDAYS, t, type Locale, type SiteContent, type Weekday } from "./schema";
import { SECTORS_BY_ID } from "./sectors";

const SCHEMA_DAY: Record<Weekday, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

/** Absolute URL for an image that may be stored as a site-relative path. */
const absolute = (src: string, origin: string) => (src.startsWith("http") ? src : new URL(src, origin).toString());

/**
 * schema.org structured data for local search (Google Maps, rich results).
 * Restaurants map to `Restaurant`, shops to `Store`.
 */
export function buildJsonLd(content: SiteContent, pageUrl: string, locale: Locale) {
  const origin = new URL(pageUrl).origin;
  const openingHoursSpecification = WEEKDAYS.flatMap((day) =>
    content.hours[day].map((range) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${SCHEMA_DAY[day]}`,
      opens: range.from,
      closes: range.to === "24:00" ? "23:59" : range.to,
    })),
  );
  const specialClosures = content.closures.map((c) => ({
    "@type": "OpeningHoursSpecification",
    validFrom: c.from,
    validThrough: c.to,
    opens: "00:00",
    closes: "00:00",
  }));

  const sameAs = [content.contact.instagram, content.contact.facebook].filter(Boolean);
  const hero = heroOf(content);
  const image = hero?.image?.src ?? content.logo?.src;
  const hasMenu = content.blocks.some((b) => b.type === "menu" && !b.hidden);
  const isFoodPlace = content.sector === "restaurant" || content.sector === "bar";

  return {
    "@context": "https://schema.org",
    "@type": SECTORS_BY_ID[content.sector].schemaType,
    name: content.name,
    description: t(hero?.tagline, locale),
    url: pageUrl,
    ...(image ? { image: [absolute(image, origin)] } : {}),
    telephone: content.contact.phone?.replace(/\s+/g, ""),
    email: content.contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: content.address.street,
      addressLocality: content.address.city,
      postalCode: content.address.postalCode,
      addressRegion: content.address.province,
      addressCountry: content.address.country,
    },
    ...(content.address.lat !== undefined && content.address.lng !== undefined
      ? { geo: { "@type": "GeoCoordinates", latitude: content.address.lat, longitude: content.address.lng } }
      : {}),
    openingHoursSpecification: [...openingHoursSpecification, ...specialClosures],
    ...(sameAs.length ? { sameAs } : {}),
    ...(content.priceRange ? { priceRange: content.priceRange } : {}),
    ...(isFoodPlace
      ? {
          servesCuisine: content.cuisine.length ? content.cuisine : undefined,
          acceptsReservations: Boolean(content.contact.bookingUrl || content.contact.phone),
          ...(hasMenu ? { hasMenu: `${pageUrl}#menu` } : {}),
        }
      : {}),
  };
}

/** Serialize JSON-LD safely for a <script> tag (no `</script>` breakout). */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function mapsUrl(content: SiteContent): string {
  const { street, city, postalCode, lat, lng } = content.address;
  const destination = lat !== undefined && lng !== undefined ? `${lat},${lng}` : `${street}, ${postalCode} ${city}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
