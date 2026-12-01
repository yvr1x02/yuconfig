import type { SiteContentInput } from "../schema";

/** Invented business, used for demos only. */
export const ottobre = {
  version: 2,
  sector: "shop",
  name: "Ottobre",
  style: {
    palette: "inchiostro",
    fonts: "editoriale",
    shape: "square",
    density: "airy",
  },
  locales: ["it", "en"],
  address: {
    street: "Corso dei Mestieri 41",
    city: "Arezzo",
    postalCode: "52100",
    province: "AR",
    country: "IT",
    lat: 43.4651,
    lng: 11.8789,
  },
  contact: {
    phone: "+39 0575 000 003",
    whatsapp: "+39 333 000 0003",
    email: "bottega@ottobre.example",
    instagram: "https://instagram.com/",
  },
  hours: {
    mon: [
      {
        from: "15:30",
        to: "19:30",
      },
    ],
    tue: [
      {
        from: "10:00",
        to: "13:00",
      },
      {
        from: "15:30",
        to: "19:30",
      },
    ],
    wed: [
      {
        from: "10:00",
        to: "13:00",
      },
      {
        from: "15:30",
        to: "19:30",
      },
    ],
    thu: [
      {
        from: "10:00",
        to: "13:00",
      },
      {
        from: "15:30",
        to: "19:30",
      },
    ],
    fri: [
      {
        from: "10:00",
        to: "13:00",
      },
      {
        from: "15:30",
        to: "19:30",
      },
    ],
    sat: [
      {
        from: "10:00",
        to: "19:30",
      },
    ],
    sun: [],
  },
  closures: [],
  cuisine: [],
  blocks: [
    {
      id: "apertura",
      type: "hero",
      variant: "editorial",
      tagline: {
        it: "Carta, ceramiche e piccoli oggetti fatti a mano in Toscana.",
        en: "Paper, ceramics and small objects handmade in Tuscany.",
      },
      image: {
        src: "/demo/ottobre-hero.svg",
        alt: {
          it: "Scaffali della bottega con quaderni e ceramiche",
          en: "Shop shelves with notebooks and ceramics",
        },
      },
    },
    {
      id: "regali",
      type: "banner",
      variant: "outline",
      text: {
        it: "Pacchetti regalo gratis e spedizioni in tutta Italia",
        en: "Free gift wrapping and shipping across Italy",
      },
      linkLabel: { it: "Scrivici", en: "Email us" },
      linkUrl: "https://example.com/contatti",
    },
    {
      id: "chi-siamo",
      type: "about",
      variant: "image",
      image: { src: "/demo/ottobre-banco.svg", alt: { it: "Il banco da lavoro", en: "The workbench" } },
      text: {
        it: "Ottobre è una bottega di oggetti scelti uno per uno: quaderni rilegati a mano, tazze smaltate da una ceramista di Anghiari, stampe in tiratura limitata. Facciamo pacchetti regalo gratis e spediamo in tutta Italia.",
        en: "Ottobre is a shop of objects picked one by one: hand-bound notebooks, glazed mugs by a ceramicist from Anghiari, limited-edition prints. Gift wrapping is free and we ship across Italy.",
      },
    },
    {
      id: "prodotti",
      type: "products",
      variant: "featured",
      categories: [
        {
          id: "carta",
          name: {
            it: "Carta",
            en: "Paper",
          },
          products: [
            {
              id: "quaderno-a5",
              name: {
                it: "Quaderno rilegato A5",
                en: "Hand-bound A5 notebook",
              },
              description: {
                it: "Copertina in carta marmorizzata, 96 pagine",
                en: "Marbled paper cover, 96 pages",
              },
              price: 24,
              image: {
                src: "/demo/ottobre-quaderno.svg",
                alt: {
                  it: "Quaderno marmorizzato",
                  en: "Marbled notebook",
                },
              },
            },
            {
              id: "stampa",
              name: {
                it: 'Stampa "Colline" 30×40',
                en: '"Hills" print 30×40',
              },
              description: {
                it: "Risografia in 50 copie numerate",
                en: "Risograph, 50 numbered copies",
              },
              price: 35,
              image: {
                src: "/demo/ottobre-stampa.svg",
                alt: {
                  it: "Stampa con colline",
                  en: "Print of hills",
                },
              },
            },
          ],
        },
        {
          id: "ceramiche",
          name: {
            it: "Ceramiche",
            en: "Ceramics",
          },
          products: [
            {
              id: "tazza",
              name: {
                it: "Tazza smaltata",
                en: "Glazed mug",
              },
              description: {
                it: "Ogni pezzo è diverso, 300 ml",
                en: "Every piece is unique, 300 ml",
              },
              price: 28,
              image: {
                src: "/demo/ottobre-tazza.svg",
                alt: {
                  it: "Tazza smaltata blu",
                  en: "Blue glazed mug",
                },
              },
            },
            {
              id: "piatto",
              name: {
                it: "Piatto da portata",
                en: "Serving plate",
              },
              price: 46,
              image: {
                src: "/demo/ottobre-piatto.svg",
                alt: {
                  it: "Piatto da portata",
                  en: "Serving plate",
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
      variant: "strip",
      images: [
        {
          src: "/demo/ottobre-vetrina.svg",
          alt: {
            it: "La vetrina",
            en: "The shop window",
          },
        },
        {
          src: "/demo/ottobre-banco.svg",
          alt: {
            it: "Il banco da lavoro",
            en: "The workbench",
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
