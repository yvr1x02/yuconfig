import type { Allergen, Locale, MenuItem, Weekday } from "./schema";

const dictionary = {
  it: {
    navLabel: "Sezioni",
    from: "da",
    openNow: "Aperto ora",
    closedNow: "Chiuso ora",
    closesAt: (time: string) => `chiude alle ${time}`,
    opensAt: (when: string, time: string) => `apre ${when} alle ${time}`,
    today: "oggi",
    tomorrow: "domani",
    closedToday: "Oggi chiusura straordinaria",
    call: "Chiama",
    whatsapp: "WhatsApp",
    write: "Scrivici",
    directions: "Indicazioni",
    menuNote: "Prezzi in euro, coperto incluso. Chiedi al personale per intolleranze e allergie.",
    hoursTitle: "Orari",
    whereTitle: "Dove siamo",
    closed: "Chiuso",
    closureFromTo: (from: string, to: string) => (from === to ? `Chiuso il ${from}` : `Chiuso dal ${from} al ${to}`),
    allergensTitle: "Allergeni",
    follow: "Seguici",
    language: "Lingua",
    demoNotice: "Sito dimostrativo: l'attività, i prezzi e i contatti sono inventati.",
    madeWith: "Sito realizzato con YuConfig",
    skipToContent: "Vai al contenuto",
    priceOnRequest: "Prezzo su richiesta",
    weekdays: {
      mon: "Lunedì",
      tue: "Martedì",
      wed: "Mercoledì",
      thu: "Giovedì",
      fri: "Venerdì",
      sat: "Sabato",
      sun: "Domenica",
    } satisfies Record<Weekday, string>,
    allergens: {
      gluten: "Glutine",
      crustaceans: "Crostacei",
      eggs: "Uova",
      fish: "Pesce",
      peanuts: "Arachidi",
      soy: "Soia",
      milk: "Latte",
      nuts: "Frutta a guscio",
      celery: "Sedano",
      mustard: "Senape",
      sesame: "Sesamo",
      sulphites: "Solfiti",
      lupin: "Lupini",
      molluscs: "Molluschi",
    } satisfies Record<Allergen, string>,
    tags: {
      vegetarian: "Vegetariano",
      vegan: "Vegano",
      spicy: "Piccante",
      signature: "Della casa",
    } satisfies Record<MenuItem["tags"][number], string>,
  },
  en: {
    navLabel: "Sections",
    from: "from",
    openNow: "Open now",
    closedNow: "Closed now",
    closesAt: (time: string) => `closes at ${time}`,
    opensAt: (when: string, time: string) => `opens ${when} at ${time}`,
    today: "today",
    tomorrow: "tomorrow",
    closedToday: "Closed today for a special closure",
    call: "Call",
    whatsapp: "WhatsApp",
    write: "Email us",
    directions: "Directions",
    menuNote: "Prices in euro, cover charge included. Please ask our staff about allergies and intolerances.",
    hoursTitle: "Opening hours",
    whereTitle: "Find us",
    closed: "Closed",
    closureFromTo: (from: string, to: string) => (from === to ? `Closed on ${from}` : `Closed from ${from} to ${to}`),
    allergensTitle: "Allergens",
    follow: "Follow us",
    language: "Language",
    demoNotice: "Demo website: the business, prices and contacts are made up.",
    madeWith: "Website made with YuConfig",
    skipToContent: "Skip to content",
    priceOnRequest: "Price on request",
    weekdays: {
      mon: "Monday",
      tue: "Tuesday",
      wed: "Wednesday",
      thu: "Thursday",
      fri: "Friday",
      sat: "Saturday",
      sun: "Sunday",
    },
    allergens: {
      gluten: "Gluten",
      crustaceans: "Crustaceans",
      eggs: "Eggs",
      fish: "Fish",
      peanuts: "Peanuts",
      soy: "Soy",
      milk: "Milk",
      nuts: "Tree nuts",
      celery: "Celery",
      mustard: "Mustard",
      sesame: "Sesame",
      sulphites: "Sulphites",
      lupin: "Lupin",
      molluscs: "Molluscs",
    },
    tags: { vegetarian: "Vegetarian", vegan: "Vegan", spicy: "Spicy", signature: "House special" },
  },
} as const;

export type Dictionary = (typeof dictionary)["it"];

export function dict(locale: Locale): Dictionary {
  return dictionary[locale] as Dictionary;
}

const intlLocale = (locale: Locale) => (locale === "en" ? "en-GB" : "it-IT");

export function formatPrice(value: number, locale: Locale): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

/** 2027-01-12 → "12 gen" / "12 Jan" */
export function formatShortDate(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${isoDate}T12:00:00Z`),
  );
}

/** 90 → "1 h 30 min" */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/\s+/g, "")}`;
}

export function whatsappHref(phone: string) {
  return `https://wa.me/${phone.replace(/[^\d]/g, "")}`;
}
