import type { SiteContentInput } from "../schema";

/** Invented business, used for demos only. */
export const rondini = {
  version: 2,
  sector: "bnb",
  name: "Casa delle Rondini",
  style: { palette: "oliva", fonts: "rustico", shape: "soft", density: "airy" },
  locales: ["it", "en"],
  address: {
    street: "Strada delle Vigne 21",
    city: "Arezzo",
    postalCode: "52100",
    province: "AR",
    country: "IT",
    lat: 43.4512,
    lng: 11.8532,
  },
  contact: {
    phone: "+39 0575 000 006",
    email: "ospiti@rondini.example",
    bookingUrl: "https://example.com/disponibilita",
    instagram: "https://instagram.com/",
  },
  hours: {
    mon: [{ from: "08:00", to: "20:00" }],
    tue: [{ from: "08:00", to: "20:00" }],
    wed: [{ from: "08:00", to: "20:00" }],
    thu: [{ from: "08:00", to: "20:00" }],
    fri: [{ from: "08:00", to: "20:00" }],
    sat: [{ from: "08:00", to: "20:00" }],
    sun: [{ from: "08:00", to: "20:00" }],
  },
  closures: [],
  cuisine: [],
  blocks: [
    {
      id: "apertura",
      type: "hero",
      variant: "full",
      tagline: {
        it: "Quattro camere in un casale tra le vigne, a dieci minuti da Arezzo.",
        en: "Four rooms in a farmhouse among the vineyards, ten minutes from Arezzo.",
      },
      image: { src: "/demo/rondini-hero.svg", alt: { it: "Il casale al tramonto", en: "The farmhouse at sunset" } },
      showStatus: false,
    },
    {
      id: "camere",
      type: "products",
      variant: "grid",
      categories: [
        {
          id: "camere",
          name: { it: "Camere", en: "Rooms" },
          products: [
            {
              id: "glicine",
              name: { it: "Camera Glicine", en: "Wisteria room" },
              description: {
                it: "Matrimoniale, vista vigna, bagno privato",
                en: "Double, vineyard view, private bathroom",
              },
              price: 95,
              image: { src: "/demo/rondini-glicine.svg", alt: { it: "Camera Glicine", en: "Wisteria room" } },
            },
            {
              id: "fienile",
              name: { it: "Il Fienile", en: "The Hayloft" },
              description: { it: "Suite per quattro con angolo cottura", en: "Suite for four with kitchenette" },
              price: 160,
              image: { src: "/demo/rondini-fienile.svg", alt: { it: "Il Fienile", en: "The Hayloft" } },
            },
          ],
        },
      ],
    },
    {
      id: "chi-siamo",
      type: "about",
      variant: "columns",
      text: {
        it: "La colazione si fa sotto il pergolato, con le marmellate di casa e il pane del forno del paese. Vi diamo volentieri consigli su cantine, sentieri e borghi da visitare.",
        en: "Breakfast is served under the pergola, with homemade jams and bread from the village bakery. We are happy to suggest wineries, trails and villages to visit.",
      },
    },
    {
      id: "galleria",
      type: "gallery",
      variant: "strip",
      images: [
        { src: "/demo/rondini-hero.svg", alt: { it: "Il casale", en: "The farmhouse" } },
        { src: "/demo/rondini-glicine.svg", alt: { it: "Una camera", en: "A room" } },
        { src: "/demo/rondini-fienile.svg", alt: { it: "La suite", en: "The suite" } },
      ],
    },
    {
      id: "orari",
      type: "info",
      variant: "stacked",
      title: { it: "Reception e arrivi", en: "Reception and arrivals" },
    },
  ],
} satisfies SiteContentInput;
