import type { SiteContentInput } from "../schema";

/** Invented business, used for demos only. */
export const lume = {
  version: 2,
  sector: "bar",
  name: "Lume — Enoteca e cucina",
  style: {
    palette: "notte",
    fonts: "notturno",
    shape: "square",
    density: "airy",
  },
  locales: ["it", "en"],
  address: {
    street: "Vicolo della Luce 3",
    city: "Arezzo",
    postalCode: "52100",
    province: "AR",
    country: "IT",
    lat: 43.4672,
    lng: 11.8823,
  },
  contact: {
    phone: "+39 0575 000 002",
    email: "tavoli@lume.example",
    bookingUrl: "https://example.com/prenota",
    instagram: "https://instagram.com/",
  },
  hours: {
    mon: [],
    tue: [
      {
        from: "18:00",
        to: "00:30",
      },
    ],
    wed: [
      {
        from: "18:00",
        to: "00:30",
      },
    ],
    thu: [
      {
        from: "18:00",
        to: "01:30",
      },
    ],
    fri: [
      {
        from: "18:00",
        to: "02:00",
      },
    ],
    sat: [
      {
        from: "18:00",
        to: "02:00",
      },
    ],
    sun: [
      {
        from: "18:00",
        to: "00:00",
      },
    ],
  },
  closures: [],
  cuisine: ["Wine bar", "Piatti da condividere"],
  priceRange: "€€€",
  blocks: [
    {
      id: "apertura",
      type: "hero",
      variant: "full",
      tagline: {
        it: "Vini naturali, piatti piccoli, luci basse. Fino a tardi.",
        en: "Natural wines, small plates, low lights. Open late.",
      },
      image: {
        src: "/demo/lume-hero.svg",
        alt: {
          it: "Il bancone dell'enoteca di sera",
          en: "The wine bar counter at night",
        },
      },
    },
    {
      id: "chi-siamo",
      type: "about",
      variant: "centered",
      text: {
        it: "Lume è un'enoteca con cucina: una lista di oltre cento etichette, quasi tutte di piccoli produttori, e una carta corta pensata per essere condivisa. Il giovedì c'è musica dal vivo, il resto della settimana c'è solo da scegliere cosa aprire.",
        en: "Lume is a wine bar with a kitchen: over a hundred labels, almost all from small producers, and a short menu made for sharing. On Thursdays there is live music; the rest of the week, you only have to choose what to open.",
      },
    },
    {
      id: "menu",
      type: "menu",
      variant: "cards",
      categories: [
        {
          id: "piccoli",
          name: {
            it: "Piatti piccoli",
            en: "Small plates",
          },
          items: [
            {
              id: "burrata",
              name: {
                it: "Burrata, pesche e basilico",
                en: "Burrata, peaches and basil",
              },
              price: 12,
              allergens: ["milk"],
              tags: ["vegetarian"],
            },
            {
              id: "tartare",
              name: {
                it: "Tartare di manzo al coltello",
                en: "Hand-cut beef tartare",
              },
              price: 16,
              allergens: ["mustard", "eggs"],
              tags: ["signature"],
            },
            {
              id: "polpo",
              name: {
                it: "Polpo, patate affumicate, paprika",
                en: "Octopus, smoked potatoes, paprika",
              },
              price: 15,
              allergens: ["molluscs"],
              tags: ["spicy"],
            },
          ],
        },
        {
          id: "vini",
          name: {
            it: "Al calice",
            en: "By the glass",
          },
          items: [
            {
              id: "bianco",
              name: {
                it: "Bianco macerato del giorno",
                en: "Skin-contact white of the day",
              },
              price: 7,
              allergens: ["sulphites"],
              tags: [],
            },
            {
              id: "rosso",
              name: {
                it: "Sangiovese di collina",
                en: "Hillside Sangiovese",
              },
              price: 8,
              allergens: ["sulphites"],
              tags: [],
            },
            {
              id: "bolle",
              name: {
                it: "Rifermentato in bottiglia",
                en: "Bottle-fermented sparkling",
              },
              price: 7,
              allergens: ["sulphites"],
              tags: [],
            },
          ],
        },
      ],
    },
    {
      id: "giovedi",
      type: "banner",
      variant: "accent",
      text: { it: "Ogni giovedì musica dal vivo dalle 21:30", en: "Live music every Thursday from 9:30pm" },
    },
    {
      id: "galleria",
      type: "gallery",
      variant: "grid",
      images: [
        {
          src: "/demo/lume-calici.svg",
          alt: {
            it: "Calici sul bancone",
            en: "Glasses on the counter",
          },
        },
        {
          src: "/demo/lume-piatti.svg",
          alt: {
            it: "Piatti da condividere",
            en: "Sharing plates",
          },
        },
      ],
    },
    {
      id: "orari",
      type: "info",
      variant: "split",
    },
  ],
} satisfies SiteContentInput;
