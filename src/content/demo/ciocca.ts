import type { SiteContentInput } from "../schema";

/** Invented business, used for demos only. */
export const ciocca = {
  version: 2,
  sector: "beauty",
  name: "Ciocca — parrucchieri",
  style: { palette: "pesca", fonts: "elegante", shape: "round", density: "airy" },
  locales: ["it", "en"],
  address: {
    street: "Via delle Forbici 8",
    city: "Arezzo",
    postalCode: "52100",
    province: "AR",
    country: "IT",
    lat: 43.4644,
    lng: 11.8811,
  },
  contact: {
    phone: "+39 0575 000 005",
    whatsapp: "+39 333 000 0005",
    bookingUrl: "https://example.com/appuntamento",
    instagram: "https://instagram.com/",
  },
  hours: {
    mon: [],
    tue: [{ from: "09:00", to: "19:00" }],
    wed: [{ from: "09:00", to: "19:00" }],
    thu: [{ from: "10:00", to: "21:00" }],
    fri: [{ from: "09:00", to: "19:00" }],
    sat: [{ from: "08:30", to: "18:00" }],
    sun: [],
  },
  closures: [],
  cuisine: [],
  blocks: [
    {
      id: "apertura",
      type: "hero",
      variant: "centered",
      tagline: {
        it: "Tagli, colore e trattamenti naturali. Senza fretta, su appuntamento.",
        en: "Cuts, colour and natural treatments. Unhurried, by appointment.",
      },
      image: { src: "/demo/ciocca-hero.svg", alt: { it: "Il salone", en: "The salon" } },
    },
    {
      id: "servizi",
      type: "services",
      variant: "cards",
      note: {
        it: "I prezzi possono variare in base alla lunghezza dei capelli.",
        en: "Prices may vary with hair length.",
      },
      categories: [
        {
          id: "taglio",
          name: { it: "Taglio e piega", en: "Cut and style" },
          services: [
            {
              id: "taglio-donna",
              name: { it: "Taglio donna", en: "Women's cut" },
              price: 35,
              priceFrom: true,
              durationMinutes: 45,
            },
            { id: "taglio-uomo", name: { it: "Taglio uomo", en: "Men's cut" }, price: 22, durationMinutes: 30 },
            { id: "piega", name: { it: "Piega", en: "Blow-dry" }, price: 20, priceFrom: true, durationMinutes: 30 },
          ],
        },
        {
          id: "colore",
          name: { it: "Colore", en: "Colour" },
          services: [
            {
              id: "balayage",
              name: { it: "Balayage", en: "Balayage" },
              description: {
                it: "Schiariture a mano libera, effetto naturale",
                en: "Freehand highlights, natural effect",
              },
              price: 90,
              priceFrom: true,
              durationMinutes: 150,
            },
            { id: "tinta", name: { it: "Tinta vegetale", en: "Plant-based colour" }, price: 45, durationMinutes: 90 },
          ],
        },
      ],
    },
    {
      id: "chi-siamo",
      type: "about",
      variant: "centered",
      text: {
        it: "Siamo tre parrucchiere con la passione per il colore naturale. Usiamo prodotti vegetali e ci prendiamo il tempo di ascoltarti prima di prendere le forbici.",
        en: "We are three hairdressers who love natural colour. We use plant-based products and take the time to listen before we pick up the scissors.",
      },
    },
    {
      id: "recensione",
      type: "quote",
      variant: "plain",
      text: {
        it: "Finalmente un colore che non sembra un colore.",
        en: "Finally a colour that doesn't look like dye.",
      },
      author: "Marta",
    },
    { id: "orari", type: "info", variant: "split" },
  ],
} satisfies SiteContentInput;
