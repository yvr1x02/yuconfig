import type { SiteContentInput } from "../schema";

/** Invented business, used for demos only. */
export const legnovivo = {
  version: 2,
  sector: "craft",
  name: "Legno Vivo",
  style: { palette: "ardesia", fonts: "geometrico", shape: "square", density: "compact" },
  locales: ["it"],
  address: { street: "Via dei Falegnami 5", city: "Arezzo", postalCode: "52100", province: "AR", country: "IT" },
  contact: { phone: "+39 0575 000 007", email: "laboratorio@legnovivo.example" },
  hours: {
    mon: [
      { from: "08:00", to: "12:30" },
      { from: "14:00", to: "18:00" },
    ],
    tue: [
      { from: "08:00", to: "12:30" },
      { from: "14:00", to: "18:00" },
    ],
    wed: [
      { from: "08:00", to: "12:30" },
      { from: "14:00", to: "18:00" },
    ],
    thu: [
      { from: "08:00", to: "12:30" },
      { from: "14:00", to: "18:00" },
    ],
    fri: [
      { from: "08:00", to: "12:30" },
      { from: "14:00", to: "18:00" },
    ],
    sat: [],
    sun: [],
  },
  closures: [],
  cuisine: [],
  blocks: [
    {
      id: "apertura",
      type: "hero",
      variant: "editorial",
      tagline: { it: "Mobili su misura, restauri e piccole riparazioni. Dal 1972.", en: "" },
      image: { src: "/demo/legnovivo-hero.svg", alt: { it: "Il laboratorio", en: "The workshop" } },
    },
    {
      id: "servizi",
      type: "services",
      variant: "list",
      categories: [
        {
          id: "lavori",
          name: { it: "Lavori", en: "Work" },
          services: [
            {
              id: "misura",
              name: { it: "Mobili su misura", en: "Custom furniture" },
              description: { it: "Sopralluogo e preventivo gratuiti" },
            },
            {
              id: "restauro",
              name: { it: "Restauro mobili antichi", en: "Antique restoration" },
              price: 150,
              priceFrom: true,
            },
            { id: "riparazioni", name: { it: "Piccole riparazioni", en: "Small repairs" }, price: 40, priceFrom: true },
          ],
        },
      ],
    },
    {
      id: "lavori",
      type: "gallery",
      variant: "mosaic",
      title: { it: "Lavori recenti" },
      images: [
        { src: "/demo/legnovivo-tavolo.svg", alt: { it: "Tavolo in noce" } },
        { src: "/demo/legnovivo-libreria.svg", alt: { it: "Libreria su misura" } },
        { src: "/demo/legnovivo-sedia.svg", alt: { it: "Sedia restaurata" } },
      ],
    },
    {
      id: "preventivo",
      type: "banner",
      variant: "accent",
      text: { it: "Hai un'idea? Mandaci una foto o uno schizzo: rispondiamo entro due giorni." },
      linkLabel: { it: "Scrivici" },
      linkUrl: "https://example.com/preventivo",
    },
    { id: "orari", type: "info", variant: "split" },
  ],
} satisfies SiteContentInput;
