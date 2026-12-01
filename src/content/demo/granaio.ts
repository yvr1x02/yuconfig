import type { SiteContentInput } from "../schema";

/** Invented business, used for demos only. */
export const granaio = {
  version: 2,
  sector: "shop",
  name: "Forno Il Granaio",
  style: {
    palette: "salvia",
    fonts: "moderno",
    shape: "round",
    density: "compact",
  },
  locales: ["it", "en"],
  address: {
    street: "Piazza del Grano 2",
    city: "Arezzo",
    postalCode: "52100",
    province: "AR",
    country: "IT",
    lat: 43.4619,
    lng: 11.8768,
  },
  contact: {
    phone: "+39 0575 000 004",
    whatsapp: "+39 333 000 0004",
    facebook: "https://facebook.com/",
  },
  hours: {
    mon: [
      {
        from: "07:00",
        to: "13:30",
      },
    ],
    tue: [
      {
        from: "07:00",
        to: "13:30",
      },
      {
        from: "16:00",
        to: "19:30",
      },
    ],
    wed: [
      {
        from: "07:00",
        to: "13:30",
      },
      {
        from: "16:00",
        to: "19:30",
      },
    ],
    thu: [
      {
        from: "07:00",
        to: "13:30",
      },
    ],
    fri: [
      {
        from: "07:00",
        to: "13:30",
      },
      {
        from: "16:00",
        to: "19:30",
      },
    ],
    sat: [
      {
        from: "07:00",
        to: "19:30",
      },
    ],
    sun: [
      {
        from: "08:00",
        to: "12:30",
      },
    ],
  },
  closures: [],
  cuisine: [],
  blocks: [
    {
      id: "apertura",
      type: "hero",
      variant: "centered",
      tagline: {
        it: "Pane a lievito madre e grani antichi, sfornato due volte al giorno.",
        en: "Sourdough bread and heritage grains, baked twice a day.",
      },
      image: {
        src: "/demo/granaio-hero.svg",
        alt: {
          it: "Pagnotte appena sfornate sul bancone",
          en: "Freshly baked loaves on the counter",
        },
      },
    },
    {
      id: "chi-siamo",
      type: "about",
      variant: "columns",
      text: {
        it: "Al Granaio usiamo solo farine macinate a pietra da grani antichi toscani. Il pane esce dal forno alle 7 e alle 16; la schiacciata finisce presto, conviene passare prima. Su ordinazione prepariamo torte e cesti per le feste.",
        en: "At Il Granaio we only use stone-ground flour from heritage Tuscan grains. Bread comes out of the oven at 7am and 4pm; schiacciata sells out fast, so come early. We take orders for cakes and festive hampers.",
      },
    },
    {
      id: "prodotti",
      type: "products",
      variant: "list",
      categories: [
        {
          id: "pane",
          name: {
            it: "Pane",
            en: "Bread",
          },
          products: [
            {
              id: "pagnotta",
              name: {
                it: "Pagnotta di Verna",
                en: "Verna wheat loaf",
              },
              description: {
                it: "Lievito madre, 1 kg",
                en: "Sourdough, 1 kg",
              },
              price: 6.5,
              image: {
                src: "/demo/granaio-pagnotta.svg",
                alt: {
                  it: "Pagnotta",
                  en: "Loaf",
                },
              },
            },
            {
              id: "schiacciata",
              name: {
                it: "Schiacciata all'olio",
                en: "Olive oil schiacciata",
              },
              description: {
                it: "Al taglio, al kg",
                en: "By the slice, per kg",
              },
              price: 14,
              image: {
                src: "/demo/granaio-schiacciata.svg",
                alt: {
                  it: "Schiacciata",
                  en: "Schiacciata",
                },
              },
            },
          ],
        },
        {
          id: "dolci",
          name: {
            it: "Dolci",
            en: "Sweets",
          },
          products: [
            {
              id: "cantucci",
              name: {
                it: "Cantucci alle mandorle",
                en: "Almond cantucci",
              },
              description: {
                it: "Sacchetto da 250 g",
                en: "250 g bag",
              },
              price: 7,
              image: {
                src: "/demo/granaio-cantucci.svg",
                alt: {
                  it: "Cantucci",
                  en: "Cantucci",
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: "galleria",
      type: "gallery",
      variant: "mosaic",
      images: [
        {
          src: "/demo/granaio-forno.svg",
          alt: {
            it: "Il forno a legna",
            en: "The wood oven",
          },
        },
      ],
    },
    {
      id: "orari-forno",
      type: "text",
      variant: "highlight",
      title: { it: "Quando sforniamo", en: "When the bread comes out" },
      text: {
        it: "Il pane esce alle 7 e alle 16. La schiacciata del mattino di solito finisce entro le 10: se la vuoi, chiamaci e te la teniamo da parte.",
        en: "Bread comes out at 7am and 4pm. Morning schiacciata usually sells out by 10: call us and we will keep some aside.",
      },
    },
    {
      id: "orari",
      type: "info",
      variant: "stacked",
    },
  ],
} satisfies SiteContentInput;
