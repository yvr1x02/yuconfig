import type { Allergen, Locale, MenuItem, Weekday } from "./schema";

const dictionary = {
  it: {
    nav: { menu: "Menù", products: "Prodotti", about: "Chi siamo", hours: "Orari", where: "Dove siamo" },
    openNow: "Aperto ora",
    closedNow: "Chiuso ora",
    closesAt: (time: string) => `chiude alle ${time}`,
    opensAt: (when: string, time: string) => `apre ${when} alle ${time}`,
    today: "oggi",
    tomorrow: "domani",
    closedToday: "Oggi chiusura straordinaria",
    call: "Chiama",
    whatsapp: "WhatsApp",
    book: "Prenota un tavolo",
    write: "Scrivici",
    directions: "Indicazioni",
    aboutTitle: "Chi siamo",
    menuTitle: "Il menù",
    menuNote: "Prezzi in euro, coperto incluso. Chiedi al personale per intolleranze e allergie.",
    productsTitle: "In bottega",
    galleryTitle: "Uno sguardo",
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
    nav: { menu: "Menu", products: "Products", about: "About", hours: "Hours", where: "Find us" },
    openNow: "Open now",
    closedNow: "Closed now",
    closesAt: (time: string) => `closes at ${time}`,
    opensAt: (when: string, time: string) => `opens ${when} at ${time}`,
    today: "today",
    tomorrow: "tomorrow",
    closedToday: "Closed today for a special closure",
    call: "Call",
    whatsapp: "WhatsApp",
    book: "Book a table",
    write: "Email us",
    directions: "Directions",
    aboutTitle: "About us",
    menuTitle: "Menu",
    menuNote: "Prices in euro, cover charge included. Please ask our staff about allergies and intolerances.",
    productsTitle: "In the shop",
    galleryTitle: "A look inside",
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

export function telHref(phone: string) {
  return `tel:${phone.replace(/\s+/g, "")}`;
}

export function whatsappHref(phone: string) {
  return `https://wa.me/${phone.replace(/[^\d]/g, "")}`;
}
