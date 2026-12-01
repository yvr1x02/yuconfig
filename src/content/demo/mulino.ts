import type { SiteContentInput } from "../schema";

/** Invented business, used for demos only. */
export const mulino = {
  version: 2,
  sector: "restaurant",
  name: "Trattoria Il Mulino Vecchio",
  style: {
    palette: "terracotta",
    fonts: "classico",
    shape: "soft",
    density: "airy",
  },
  locales: ["it", "en"],
  address: {
    street: "Via del Mulino 14",
    city: "Arezzo",
    postalCode: "52100",
    province: "AR",
    country: "IT",
    lat: 43.4633,
    lng: 11.8796,
  },
  contact: {
    phone: "+39 0575 000 001",
    whatsapp: "+39 333 000 0001",
    email: "ciao@mulinovecchio.example",
    instagram: "https://instagram.com/",
  },
  hours: {
    mon: [],
    tue: [
      {
        from: "19:00",
        to: "22:30",
      },
    ],
    wed: [
      {
        from: "12:30",
        to: "14:30",
      },
      {
        from: "19:00",
        to: "22:30",
      },
    ],
    thu: [
      {
        from: "12:30",
        to: "14:30",
      },
      {
        from: "19:00",
        to: "22:30",
      },
    ],
    fri: [
      {
        from: "12:30",
        to: "14:30",
      },
      {
        from: "19:00",
        to: "23:30",
      },
    ],
    sat: [
      {
        from: "12:30",
        to: "15:00",
      },
      {
        from: "19:00",
        to: "23:30",
      },
    ],
    sun: [
      {
        from: "12:30",
        to: "15:00",
      },
    ],
  },
  closures: [
    {
      id: "ferie-invernali",
      from: "2027-01-12",
      to: "2027-01-26",
      note: {
        it: "Ferie invernali",
        en: "Winter break",
      },
    },
  ],
  cuisine: ["Toscana", "Casalinga"],
  priceRange: "€€",
  blocks: [
    {
      id: "apertura",
      type: "hero",
      variant: "split",
      tagline: {
        it: "Cucina toscana di famiglia, dal 1987 sempre con le stesse mani.",
        en: "Tuscan family cooking, made by the same hands since 1987.",
      },
      image: {
        src: "/demo/mulino-hero.svg",
        alt: {
          it: "La sala della trattoria con il camino acceso",
          en: "The dining room with the fireplace lit",
        },
      },
    },
    {
      id: "chi-siamo",
      type: "about",
      variant: "columns",
      text: {
        it: "Siamo una trattoria piccola, dieci tavoli e un camino. La pasta si tira la mattina, il pane arriva dal forno all'angolo e la carne da un allevamento della Valdichiana. Il menù cambia con le stagioni: quello che trovi qui sotto è quello di oggi.",
        en: "We are a small trattoria: ten tables and a fireplace. Pasta is rolled every morning, bread comes from the bakery round the corner and meat from a Valdichiana farm. The menu follows the seasons: what you see below is today's.",
      },
    },
    {
      id: "menu",
      type: "menu",
      variant: "columns",
      note: {
        it: "Prezzi in euro, coperto incluso. Chiedi al personale per intolleranze e allergie.",
        en: "Prices in euro, cover charge included. Please ask our staff about allergies and intolerances.",
      },
      categories: [
        {
          id: "antipasti",
          name: {
            it: "Antipasti",
            en: "Starters",
          },
          items: [
            {
              id: "crostini",
              name: {
                it: "Crostini neri",
                en: "Chicken liver crostini",
              },
              description: {
                it: "Fegatini, capperi e vin santo",
                en: "Chicken livers, capers and vin santo",
              },
              price: 8,
              allergens: ["gluten"],
              tags: ["signature"],
            },
            {
              id: "tagliere",
              name: {
                it: "Tagliere del Casentino",
                en: "Casentino cold cuts board",
              },
              description: {
                it: "Salumi e pecorini del territorio",
                en: "Local cured meats and pecorino",
              },
              price: 14,
              allergens: ["milk"],
              tags: [],
            },
            {
              id: "panzanella",
              name: {
                it: "Panzanella",
                en: "Panzanella",
              },
              description: {
                it: "Pane raffermo, pomodoro, cipolla rossa, basilico",
                en: "Stale bread, tomato, red onion, basil",
              },
              price: 9,
              allergens: ["gluten"],
              tags: ["vegan"],
            },
          ],
        },
        {
          id: "primi",
          name: {
            it: "Primi",
            en: "First courses",
          },
          items: [
            {
              id: "pici",
              name: {
                it: "Pici al ragù bianco",
                en: "Pici with white ragù",
              },
              description: {
                it: "Pasta tirata a mano, ragù di chianina",
                en: "Hand-rolled pasta, Chianina ragù",
              },
              price: 13,
              allergens: ["gluten", "celery"],
              tags: ["signature"],
            },
            {
              id: "ribollita",
              name: {
                it: "Ribollita",
                en: "Ribollita",
              },
              description: {
                it: "Zuppa di pane, cavolo nero e fagioli",
                en: "Bread soup with black kale and beans",
              },
              price: 11,
              allergens: ["gluten", "celery"],
              tags: ["vegan"],
            },
            {
              id: "tortelli",
              name: {
                it: "Tortelli di patate",
                en: "Potato tortelli",
              },
              description: {
                it: "Con burro e salvia",
                en: "With butter and sage",
              },
              price: 12,
              allergens: ["gluten", "eggs", "milk"],
              tags: ["vegetarian"],
            },
          ],
        },
        {
          id: "secondi",
          name: {
            it: "Secondi",
            en: "Main courses",
          },
          items: [
            {
              id: "fiorentina",
              name: {
                it: "Bistecca alla fiorentina",
                en: "Florentine T-bone steak",
              },
              description: {
                it: "Al chilo, minimo 1 kg",
                en: "Priced per kg, minimum 1 kg",
              },
              price: 55,
              allergens: [],
              tags: ["signature"],
            },
            {
              id: "peposo",
              name: {
                it: "Peposo dell'Impruneta",
                en: "Impruneta peppered beef stew",
              },
              price: 18,
              allergens: ["sulphites"],
              tags: ["spicy"],
            },
          ],
        },
        {
          id: "dolci",
          name: {
            it: "Dolci",
            en: "Desserts",
          },
          items: [
            {
              id: "cantucci",
              name: {
                it: "Cantucci e vin santo",
                en: "Cantucci and vin santo",
              },
              price: 7,
              allergens: ["gluten", "eggs", "nuts", "sulphites"],
              tags: [],
            },
            {
              id: "zuppa-inglese",
              name: {
                it: "Zuppa inglese della nonna",
                en: "Grandma's zuppa inglese",
              },
              price: 7,
              allergens: ["gluten", "eggs", "milk"],
              tags: ["vegetarian"],
            },
          ],
        },
      ],
    },
    {
      id: "recensione",
      type: "quote",
      variant: "large",
      text: {
        it: "I pici più buoni che abbia mangiato fuori da casa di mia nonna. E il camino acceso fa il resto.",
        en: "The best pici I have eaten outside my grandmother's kitchen. The fireplace does the rest.",
      },
      author: "Giulia, cliente da dieci anni",
    },
    {
      id: "galleria",
      type: "gallery",
      variant: "mosaic",
      images: [
        {
          src: "/demo/mulino-pasta.svg",
          alt: {
            it: "Pici al ragù bianco",
            en: "Pici with white ragù",
          },
        },
        {
          src: "/demo/mulino-tavola.svg",
          alt: {
            it: "Tavola apparecchiata",
            en: "A laid table",
          },
        },
        {
          src: "/demo/mulino-vino.svg",
          alt: {
            it: "Vini della cantina",
            en: "Wines from our cellar",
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
