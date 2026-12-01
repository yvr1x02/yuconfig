import type { BlockType, Locale, Sector } from "./schema";

type L = { it: string; en: string };

export type SectorInfo = {
  id: Sector;
  label: string;
  description: string;
  schemaType: string;
  booking: L;
  /** Default section titles that differ from the generic ones. */
  titles: Partial<Record<BlockType, L>>;
};

export const SECTOR_LIST: SectorInfo[] = [
  {
    id: "restaurant",
    label: "Ristorante",
    description: "Trattorie, osterie, pizzerie",
    schemaType: "Restaurant",
    booking: { it: "Prenota un tavolo", en: "Book a table" },
    titles: { menu: { it: "Il menù", en: "Menu" } },
  },
  {
    id: "bar",
    label: "Bar e enoteca",
    description: "Caffè, cocktail bar, wine bar",
    schemaType: "BarOrPub",
    booking: { it: "Prenota", en: "Book" },
    titles: { menu: { it: "Da bere e da mangiare", en: "Drinks and food" } },
  },
  {
    id: "shop",
    label: "Negozio",
    description: "Botteghe, forni, alimentari",
    schemaType: "Store",
    booking: { it: "Ordina", en: "Order" },
    titles: { products: { it: "In bottega", en: "In the shop" } },
  },
  {
    id: "beauty",
    label: "Parrucchiere ed estetica",
    description: "Saloni, barbieri, centri estetici",
    schemaType: "BeautySalon",
    booking: { it: "Prenota un appuntamento", en: "Book an appointment" },
    titles: { services: { it: "Servizi e prezzi", en: "Services and prices" } },
  },
  {
    id: "bnb",
    label: "B&B e alloggi",
    description: "Bed & breakfast, affittacamere",
    schemaType: "BedAndBreakfast",
    booking: { it: "Verifica disponibilità", en: "Check availability" },
    titles: { products: { it: "Le camere", en: "Rooms" }, services: { it: "Servizi", en: "Amenities" } },
  },
  {
    id: "craft",
    label: "Artigiano",
    description: "Laboratori, sarti, falegnami",
    schemaType: "LocalBusiness",
    booking: { it: "Chiedi un preventivo", en: "Ask for a quote" },
    titles: { products: { it: "I lavori", en: "Our work" }, services: { it: "Cosa facciamo", en: "What we do" } },
  },
];

export const SECTORS_BY_ID = Object.fromEntries(SECTOR_LIST.map((s) => [s.id, s])) as Record<Sector, SectorInfo>;

const GENERIC_TITLES: Record<BlockType, L> = {
  hero: { it: "", en: "" },
  about: { it: "Chi siamo", en: "About us" },
  menu: { it: "Il menù", en: "Menu" },
  products: { it: "Prodotti", en: "Products" },
  services: { it: "Servizi", en: "Services" },
  gallery: { it: "Galleria", en: "Gallery" },
  info: { it: "Orari e contatti", en: "Hours and contacts" },
  text: { it: "", en: "" },
  quote: { it: "", en: "" },
  banner: { it: "", en: "" },
};

export function defaultTitle(sector: Sector, type: BlockType, locale: Locale): string {
  return (SECTORS_BY_ID[sector].titles[type] ?? GENERIC_TITLES[type])[locale];
}

/** Blocks that show up in the site navigation. */
export const NAV_BLOCKS: BlockType[] = ["about", "menu", "products", "services", "gallery", "info"];

export type BlockInfo = { label: string; description: string; variants: Record<string, string> };

/** Names shown in the configurator. */
export const BLOCK_INFO: Record<BlockType, BlockInfo> = {
  hero: {
    label: "Apertura",
    description: "Nome, frase e pulsanti in cima alla pagina",
    variants: { split: "Divisa", full: "A tutto schermo", centered: "Centrata", editorial: "Rivista" },
  },
  about: {
    label: "Chi siamo",
    description: "La storia dell'attività",
    variants: { columns: "Due colonne", centered: "Centrato", image: "Con foto" },
  },
  menu: {
    label: "Menù",
    description: "Piatti e bevande con prezzi e allergeni",
    variants: { list: "Lista", cards: "Schede", columns: "Colonne" },
  },
  products: {
    label: "Prodotti",
    description: "Vetrina con foto e prezzi",
    variants: { grid: "Griglia", list: "Elenco", featured: "In evidenza" },
  },
  services: {
    label: "Servizi",
    description: "Listino con prezzi e durata",
    variants: { list: "Listino", cards: "Schede" },
  },
  gallery: {
    label: "Galleria",
    description: "Foto del locale e dei prodotti",
    variants: { mosaic: "Mosaico", grid: "Griglia", strip: "A scorrimento" },
  },
  info: {
    label: "Orari e contatti",
    description: "Orari, indirizzo e indicazioni",
    variants: { split: "Affiancati", stacked: "Uno sotto l'altro" },
  },
  text: {
    label: "Testo",
    description: "Un paragrafo libero",
    variants: { plain: "Semplice", highlight: "In evidenza" },
  },
  quote: {
    label: "Citazione",
    description: "Una recensione o una frase",
    variants: { plain: "Semplice", large: "Grande" },
  },
  banner: {
    label: "Avviso",
    description: "Una striscia con un messaggio e un link",
    variants: { accent: "Colorato", outline: "Bordato" },
  },
};
