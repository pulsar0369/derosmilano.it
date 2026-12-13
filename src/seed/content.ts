/**
 * Seed content for DeRos.
 *
 * Every fact comes from the restaurant's current website (www.derosmilano.it,
 * crawled 2026-12-13; see docs/PROJECT_AUDIT.md). English copy is verbatim
 * from that site; Italian copy of it is a DRAFT translation flagged "needs
 * confirmation" in the CMS. Menu names are verbatim (Italian + English, as published).
 * No prices, awards, reviews, chef details or availability are invented.
 */
import type { GalleryCategory } from '@/lib/gallery'

export const SOURCE = 'Source: www.derosmilano.it (crawled 2026-12-13).'

type Localized = { it: string; en: string }

export type PhotoSeed = {
  file: string
  alt: Localized
  category: 'food' | 'interior' | 'service' | 'exterior' | 'brand'
  gallery?: GalleryCategory
  sourceUrl: string
}

const wp = (name: string) =>
  `https://www.derosmilano.it/wp-content/uploads/2025/08/${name}-scaled.jpg`

const photo = (
  name: string,
  category: PhotoSeed['category'],
  it: string,
  en: string,
  gallery: GalleryCategory | undefined = category === 'exterior' || category === 'brand'
    ? 'interior'
    : (category as GalleryCategory),
): PhotoSeed => ({ file: `${name}.jpg`, alt: { it, en }, category, gallery, sourceUrl: wp(name) })

const SPAGHETTI = [
  'Spaghetti con vongole e pomodorini',
  'Spaghetti with clams and cherry tomatoes',
] as const
const TEMPURA = [
  'Pesce in tempura con carciofi e riduzione',
  'Fish tempura with artichokes and a reduction',
] as const
const CARPACCIO = [
  'Carpaccio di pesce crudo con ravanelli e germogli',
  'Raw fish carpaccio with radish and sprouts',
] as const

/** The 30 real photographs of DeRos found on the current website (descriptions written from what each photo shows). */
export const PHOTOS: PhotoSeed[] = [
  photo(
    'deros-6',
    'interior',
    'La sala di DeRos con poltroncine in velluto blu',
    'The DeRos dining room with blue velvet armchairs',
  ),
  photo(
    'deros-7',
    'interior',
    'Tavoli apparecchiati lungo il divanetto in velluto blu',
    'Laid tables along the blue velvet banquette',
  ),
  photo(
    'deros-3',
    'interior',
    'Angolo della sala con divanetto in velluto blu',
    'Corner of the dining room with a blue velvet banquette',
  ),
  photo(
    'deros-4',
    'interior',
    'Tavolo apparecchiato accanto al divanetto in velluto',
    'A laid table beside the velvet banquette',
  ),
  photo(
    'deros-1',
    'interior',
    'Tavolo apparecchiato con calici e tovaglia bianca',
    'Table laid with wine glasses and a white tablecloth',
  ),
  photo(
    'deros-5',
    'interior',
    'Calici e bicchieri sul tavolo apparecchiato',
    'Glasses on a laid table',
  ),
  photo(
    'deros-2',
    'interior',
    'Cuscino in velluto blu con il logo DeRos',
    'Blue velvet cushion with the DeRos logo',
  ),
  photo(
    'deros-10',
    'brand',
    'Il logo DeRos Fine Restaurant su una vetrata',
    'The DeRos Fine Restaurant logo on a glass panel',
  ),
  photo(
    'deros-9',
    'exterior',
    "L'ingresso del ristorante con la tenda DeRos",
    'The restaurant entrance with the DeRos awning',
  ),
  photo('deros-15', 'service', 'Servizio del vino al tavolo', 'Wine being served at the table'),
  photo(
    'deros-12',
    'service',
    'Presentazione di una bottiglia di vino bianco',
    'A bottle of white wine being presented',
  ),
  photo(
    'deros-14',
    'service',
    'Il cameriere mostra una bottiglia di vino bianco',
    'A waiter showing a bottle of white wine',
  ),
  photo(
    '10',
    'service',
    'Bottiglia di Champagne presentata al tavolo',
    'A bottle of Champagne presented at the table',
  ),
  photo(
    'deros-35',
    'service',
    'Bottiglia di Champagne servita in terrazza',
    'A bottle of Champagne served outdoors',
  ),
  photo('deros-18', 'food', ...CARPACCIO),
  photo('deros-16', 'food', ...CARPACCIO),
  photo(
    'deros-19',
    'food',
    'Dettaglio del carpaccio con ravanelli ed erbe',
    'Close-up of the carpaccio with radish and herbs',
  ),
  photo(
    'deros-20',
    'food',
    'Carpaccio servito al tavolo con un calice di vino bianco',
    'Carpaccio served with a glass of white wine',
  ),
  photo('deros-21', 'food', ...SPAGHETTI),
  photo('deros-23', 'food', ...SPAGHETTI),
  photo(
    'deros-24',
    'food',
    'Spaghetti con vongole e pomodorini, visti dall’alto',
    'Spaghetti with clams and cherry tomatoes, from above',
  ),
  photo('deros-26', 'food', ...SPAGHETTI),
  photo('deros-27', 'food', ...SPAGHETTI),
  photo('deros-34', 'food', ...SPAGHETTI),
  photo('deros-29', 'food', ...TEMPURA),
  photo('deros-28', 'food', ...TEMPURA),
  photo(
    'deros-30',
    'food',
    'Pesce in tempura servito al tavolo',
    'Fish tempura served at the table',
  ),
  photo(
    'deros-31',
    'food',
    'Pesce in tempura con un calice di vino bianco',
    'Fish tempura with a glass of white wine',
  ),
  photo('deros-33', 'food', ...TEMPURA),
  photo(
    'deros-42',
    'food',
    'Dessert completato al tavolo con granella di frutta secca',
    'Dessert finished at the table with chopped nuts',
  ),
]

/** Photos used on the homepage gallery preview, in display order (the last one is shown wide). */
export const GALLERY_FEATURED = [
  'deros-4',
  'deros-19',
  'deros-42',
  'deros-14',
  'deros-27',
  'deros-33',
]

export type MenuItemSeed = {
  it: string
  en?: string
  descriptionIt?: string
  /** Photo file name (without .jpg) showing this dish, if any. */
  image?: string
  featured?: boolean
}

export type MenuCategorySeed = {
  slug: string
  name: Localized
  source: string
  items: MenuItemSeed[]
}

/**
 * The menu exactly as published on www.derosmilano.it/menu/ (modified 2026-02-24).
 * Spelling is kept as published so the restaurant can review it. No prices were published.
 * Category names: the English headings are verbatim; the Italian ones are draft translations.
 */
export const MENU: MenuCategorySeed[] = [
  {
    slug: 'antipasti',
    name: { it: 'Antipasti', en: 'Entrées' },
    source: 'ENTREES',
    items: [
      {
        it: 'Insalatina di carciofi sardi con sedano e parmigiano reggiano 36 mesi',
        en: 'Artichokes salad with celery and 36 months aged parmesan cheese',
      },
      { it: 'Baccalà mantecato su crema di topinambur', en: 'Creamed Cod on topinambur cream' },
      { it: 'Tiepido di mare caldo', en: 'Warm seafruit' },
      { it: 'Frittino di calamaretti spillo', en: 'Baby squid fried' },
      {
        it: 'Polpo scottato con verdure ed aiolì',
        en: 'Roasted octopus with vegetables and aiolì',
      },
      {
        it: 'Acciughe del mar cantabrico riserva “San Filippo”',
        en: 'Cantabrian anchovies “San Filippo” selection',
      },
      {
        it: 'Carpaccio di tonno rosso con wasabi fresco',
        en: 'Red Tuna carpaccio with fresh wasabi',
        image: 'deros-18',
        featured: true,
      },
      {
        it: 'Carpaccio di ricciola con limone candito , wasabi e iukari',
        en: 'Yellowtail carpaccio with lemon candy , wasabi and iukari',
      },
      { it: 'Cruditè di Mare', descriptionIt: 'Scampi / Gamberi / Ostriche / Ricci di Mare' },
    ],
  },
  {
    slug: 'primi',
    name: { it: 'Primi', en: 'First course' },
    source: 'FIRST COURSE',
    items: [
      {
        it: 'Tortello al king crab, erbette e mascarpone',
        en: 'Tortello filled with King crab turnip tops and mascarpone cheese',
      },
      {
        it: 'Risotto con Spinaci , capesante grigliate e zeste di limone',
        en: 'Risotto with spinach, grilled scallops and lemon zest',
      },
      {
        it: 'Spaghetti affumicati alle vongole e pomodorini datterini grigliati',
        en: 'Smoked spaghetti with clams and grilled datterini tomatoes',
        image: 'deros-21',
        featured: true,
      },
      {
        it: 'Linguine alla Nerano e calamaretti grigliati',
        en: 'Linguine Nerano with grilled baby squid',
      },
      {
        it: 'Paccheri all’astice pomodoro e basilico',
        en: 'Paccheri with lobster tomato and basil',
      },
      { it: 'Calamarata ai frutti di mare', en: 'Calamarata with sea food' },
    ],
  },
  {
    slug: 'secondi',
    name: { it: 'Secondi', en: 'Main course' },
    source: 'MAIN COURSE',
    items: [
      { it: 'Pescato del giorno', en: 'Catch of the day' },
      {
        it: 'Tonno rosso scottato con verdure di stagione grigliate e salsa di peperone crusco',
        en: 'Seared red tuna with grilled seasonal vegetables and crusco pepper sauce',
      },
      {
        it: 'Triglia in tempura accompagnata da cuore di carciofi sardi di stagione',
        en: 'Red mullet tempura accompanied with seasonal Sardinian artichokes',
        image: 'deros-29',
        featured: true,
      },
      { it: 'Rombo chiodato alla Mediterranea', en: 'Turbot with Mediterranean sauce' },
      { it: 'Black cod ed erbette', en: 'Black cod and herbs' },
    ],
  },
  {
    slug: 'dolci',
    name: { it: 'Dolci', en: 'Dessert' },
    source: 'DESSERT',
    items: [
      { it: 'Tiramisu’' },
      { it: 'Frutta di stagione', en: 'Seasonal fruit salad' },
      {
        it: 'Tarte tatin con crema inglese e gelato alla vaniglia',
        en: 'Tarte tatin with custard and vanilla ice cream',
      },
      { it: 'Profiterol con cioccolato caldo', en: 'Profiteroles with hot chocolate' },
      { it: 'Bàbà con gelato alla crema', en: 'Babà with Cream Gelato' },
    ],
  },
]

/** Copy from the current website. `en` is verbatim; `it` is a draft translation awaiting review. */
export const COPY = {
  heroTagline: { it: 'Autentico. Raffinato. Italiano.', en: 'Authentic. Refined. Italian.' },
  introHeading: {
    it: 'Un viaggio nei sapori autentici italiani',
    en: 'A journey through authentic Italian flavours',
  },
  intro: {
    it: "Un ristorante fine dining intimo, con una proposta culinaria d'eccezione: DeRos, ristorante di pesce, presenta un ampio menù di delizie preparate con ingredienti freschissimi, per portare in tavola creazioni fatte in casa.",
    en: 'An intimate fine-dining restaurant with an exceptional culinary offering, DeRos fish restaurant presents an extensive menu of delights, crafted with the freshest ingredients to bring homemade creations straight to your table.',
  },
  about: {
    it: 'DeRos è un ristorante di eccellenza e autenticità che, dal 2016, accoglie con orgoglio ospiti da Milano e non solo.',
    en: 'DeRos is a restaurant of excellence and authenticity that, since 2016, has proudly served guests in Milan and beyond.',
  },
  mission: {
    it: "La nostra missione è sempre stata offrire una cucina di alta qualità a chi desidera unire un'atmosfera calda e accogliente a una cucina magistrale, per un'esperienza davvero straordinaria.",
    en: 'Our mission has always been to offer high-quality cuisine to all who seek to combine a warm, inviting atmosphere with masterful cooking, creating a truly extraordinary dining experience.',
  },
  menuIntro: {
    it: 'La cucina di DeRos è genuina e deliziosa. Usiamo solo ingredienti freschissimi e veniamo incontro a ogni esigenza alimentare. Scopri il nostro menù, ricco di sapore, e contattaci per prenotare il tuo tavolo.',
    en: 'The food we serve at DeRos is both wholesome and delicious. We use only the freshest ingredients and cater to every dietary need. Discover our menu, rich in flavor, and contact us to reserve your table today!',
  },
  philosophy: {
    it: 'La cucina di DeRos è genuina e deliziosa. Usiamo solo ingredienti freschissimi e veniamo incontro a ogni esigenza alimentare.',
    en: 'The food we serve at DeRos is both wholesome and delicious. We use only the freshest ingredients and cater to every dietary need.',
  },
} satisfies Record<string, Localized>
