import fs from 'fs'
import path from 'path'
import type { Payload, RequestContext } from 'payload'

import { COPY, GALLERY_FEATURED, MENU, PHOTOS, SOURCE } from './content'
import { richText } from './lexical'
import { COOKIES, PRIVACY } from './legal'

const ASSETS = path.resolve(process.cwd(), 'seed-assets')
// A fresh context object for every operation. Plugins write flags into the request
// context (the storage plugin sets `skipCloudStorage` while it saves upload metadata),
// so sharing one object across calls would leak those flags into later uploads.
const ctx = (): RequestContext => ({ skipRevalidate: true })
const PROVIDER_URL = 'https://www.sevenrooms.com/reservations/ristorantederos'

/**
 * Loads the verified DeRos content into an EMPTY database (it does nothing if
 * pages already exist, so it can run safely on every deploy). Pass
 * `{ force: true }` only on a throwaway database.
 */
export async function seed(
  payload: Payload,
  { force = false } = {},
): Promise<'seeded' | 'skipped'> {
  const log = (message: string) => payload.logger.info(`[seed] ${message}`)

  const existing = await payload.count({ collection: 'pages', overrideAccess: true })
  if (existing.totalDocs > 0 && !force) {
    log('Content already exists: nothing to do.')
    return 'skipped'
  }

  // --- Media -------------------------------------------------------------
  const media = new Map<string, number>()
  for (const photo of PHOTOS) {
    const doc = await payload.create({
      collection: 'media',
      locale: 'it',
      context: ctx(),
      data: {
        alt: photo.alt.it,
        category: photo.category,
        isPlaceholder: false,
        credit: 'DeRos',
        sourceNote: `${SOURCE} Original file: ${photo.sourceUrl}`,
      },
      filePath: path.join(ASSETS, 'photos', photo.file),
    })
    await payload.update({
      collection: 'media',
      id: doc.id,
      locale: 'en',
      context: ctx(),
      data: { alt: photo.alt.en },
    })
    media.set(photo.file.replace(/\.jpg$/, ''), doc.id)
  }
  const logo = await payload.create({
    collection: 'media',
    locale: 'it',
    context: ctx(),
    data: {
      alt: 'Logo DeRos',
      category: 'brand',
      sourceNote: `${SOURCE} Original file: https://www.derosmilano.it/wp-content/uploads/2025/08/logo-scontorn-1.png. A vector version should be requested.`,
    },
    filePath: path.join(ASSETS, 'deros-logo-original.png'),
  })
  await payload.update({
    collection: 'media',
    id: logo.id,
    locale: 'en',
    context: ctx(),
    data: { alt: 'DeRos logo' },
  })
  const m = (name: string): number => {
    const id = media.get(name)
    if (!id) throw new Error(`Seed photo ${name} is missing`)
    return id
  }
  log(`${media.size + 1} images uploaded`)

  // --- Restaurant facts ----------------------------------------------------
  await payload.updateGlobal({
    slug: 'restaurant-info',
    locale: 'it',
    context: ctx(),
    data: {
      name: 'DeRos',
      tagline: 'Fine dining di pesce a Milano',
      description: 'DeRos, ristorante di pesce fine dining in Via Romagnosi 4 a Milano, dal 2016.',
      cuisine: 'Pesce, cucina italiana',
      since: 2016,
      logo: logo.id,
      address: {
        street: 'Via Romagnosi, 4',
        postalCode: '20121',
        city: 'Milano',
        region: 'MI',
        country: 'IT',
      },
      phone: '+39 02 3651 7680',
      mapsUrl: 'https://maps.app.goo.gl/t5BjE6xVXBp1mNLd6',
      // Published on the official site; email, legal data, price range and coordinates are unknown.
      confirmed: {
        address: true,
        phone: true,
        since: true,
        email: false,
        geo: false,
        priceRange: false,
        legal: false,
      },
      sourceNote: `${SOURCE} Email, legal name, VAT number, price range and coordinates are not published: request them from the restaurant.`,
    },
  })
  await payload.updateGlobal({
    slug: 'restaurant-info',
    locale: 'en',
    context: ctx(),
    data: {
      tagline: 'Seafood fine dining in Milan',
      description:
        'DeRos, a seafood fine-dining restaurant at Via Romagnosi 4 in Milan, since 2016.',
      cuisine: 'Seafood, Italian',
    },
  })

  const services = [
    { service: 'lunch' as const, opens: '12:00', closes: '15:00' },
    { service: 'dinner' as const, opens: '19:00', closes: '23:00' },
  ]
  await payload.updateGlobal({
    slug: 'opening-hours',
    locale: 'it',
    context: ctx(),
    data: {
      // As published on the official site ("Monday – Sunday"); some listings say closed on Monday.
      confirmed: false,
      note: 'Orari in attesa di conferma: ti consigliamo di chiamare prima della visita.',
      days: (
        ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const
      ).map((day) => ({
        day,
        closed: false,
        services,
      })),
    },
  })
  await payload.updateGlobal({
    slug: 'opening-hours',
    locale: 'en',
    context: ctx(),
    data: { note: 'Opening hours awaiting confirmation: we recommend calling before your visit.' },
  })

  await payload.updateGlobal({
    slug: 'social-links',
    context: ctx(),
    data: {
      links: [
        { platform: 'instagram', url: 'https://www.instagram.com/deros.ristorantemilano/' },
        { platform: 'facebook', url: 'https://www.facebook.com/deros.ristorante/' },
        { platform: 'tiktok', url: 'https://www.tiktok.com/@derosristorante' },
      ],
    },
  })

  await payload.updateGlobal({
    slug: 'seo-defaults',
    locale: 'it',
    context: ctx(),
    data: {
      siteName: 'DeRos Milano',
      defaultDescription:
        'DeRos, ristorante di pesce fine dining in Via Romagnosi 4 a Milano: crudi, primi e secondi di mare con ingredienti freschissimi. Dal 2016.',
      ogImage: m('deros-6'),
    },
  })
  await payload.updateGlobal({
    slug: 'seo-defaults',
    locale: 'en',
    context: ctx(),
    data: {
      defaultDescription:
        'DeRos, a seafood fine-dining restaurant at Via Romagnosi 4 in Milan: raw seafood, pasta and fish made with the freshest ingredients. Since 2016.',
    },
  })

  const halfHours = (from: string, to: string) => {
    const result: { time: string }[] = []
    for (
      let t = Number(from.slice(0, 2)) * 60 + Number(from.slice(3));
      t <= Number(to.slice(0, 2)) * 60 + Number(to.slice(3));
      t += 30
    ) {
      result.push({
        time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`,
      })
    }
    return result
  }
  await payload.updateGlobal({
    slug: 'reservation-settings',
    locale: 'it',
    context: ctx(),
    data: {
      mode: 'external',
      showRequestForm: true,
      providerName: 'SevenRooms',
      providerUrl: PROVIDER_URL,
      minGuests: 1,
      maxGuests: 8,
      leadTimeHours: 3,
      bookingWindowDays: 90,
      timeSlots: [...halfHours('12:00', '14:00'), ...halfHours('19:00', '22:00')],
      largeGroupNote: 'Per gruppi di più di 8 persone o eventi privati, chiamaci.',
      privacyVersion: 'draft-2026-12',
    },
  })
  await payload.updateGlobal({
    slug: 'reservation-settings',
    locale: 'en',
    context: ctx(),
    data: { largeGroupNote: 'For groups of more than 8 or private events, please call us.' },
  })

  // --- Homepage ------------------------------------------------------------
  await payload.updateGlobal({
    slug: 'home-page',
    locale: 'it',
    context: ctx(),
    data: {
      hero: {
        eyebrow: 'Ristorante di pesce · Milano',
        heading: "L'arte del mare.",
        text: COPY.heroTagline.it,
        image: m('deros-6'),
      },
      intro: {
        eyebrow: 'Benvenuti da DeRos',
        heading: COPY.introHeading.it,
        text: COPY.intro.it,
        image: m('deros-10'),
      },
      dishes: { eyebrow: 'Dalla cucina', heading: 'Il mare, nel piatto' },
      philosophy: {
        eyebrow: 'Filosofia',
        heading: 'Solo ingredienti freschissimi',
        text: COPY.philosophy.it,
        image: m('deros-23'),
      },
      experience: {
        eyebrow: "L'esperienza",
        heading: 'Un’atmosfera calda e accogliente',
        text: COPY.mission.it,
        images: [m('deros-15'), m('deros-12'), m('deros-2')],
      },
      menuPreview: { eyebrow: 'Il menù', heading: 'Crudi, primi e secondi di mare' },
      testimonials: { eyebrow: 'Ospiti', heading: 'Dicono di noi' },
      gallery: { eyebrow: 'Galleria', heading: 'Dentro DeRos' },
      visit: {
        eyebrow: 'Vieni a trovarci',
        heading: 'Nel centro di Milano, in Via Romagnosi',
        text: 'Prenota il tuo tavolo online o chiamaci: saremo felici di accoglierti.',
      },
      needsReview: true,
    },
  })
  await payload.updateGlobal({
    slug: 'home-page',
    locale: 'en',
    context: ctx(),
    data: {
      hero: {
        eyebrow: 'Seafood restaurant · Milan',
        heading: 'The art of seafood.',
        text: COPY.heroTagline.en,
      },
      intro: { eyebrow: 'Welcome to DeRos', heading: COPY.introHeading.en, text: COPY.intro.en },
      dishes: { eyebrow: 'From the kitchen', heading: 'The sea, on the plate' },
      philosophy: {
        eyebrow: 'Philosophy',
        heading: 'Only the freshest ingredients',
        text: COPY.philosophy.en,
      },
      experience: {
        eyebrow: 'The experience',
        heading: 'A warm, inviting atmosphere',
        text: COPY.mission.en,
      },
      menuPreview: { eyebrow: 'The menu', heading: 'Raw seafood, pasta and fish' },
      testimonials: { eyebrow: 'Guests', heading: 'What our guests say' },
      gallery: { eyebrow: 'Gallery', heading: 'Inside DeRos' },
      visit: {
        eyebrow: 'Visit us',
        heading: 'In the centre of Milan, on Via Romagnosi',
        text: 'Book your table online or give us a call: we look forward to welcoming you.',
      },
    },
  })
  log('Settings and homepage saved')

  // --- Menu ----------------------------------------------------------------
  let order = 0
  for (const [index, category] of MENU.entries()) {
    const cat = await payload.create({
      collection: 'menu-categories',
      locale: 'it',
      context: ctx(),
      data: { name: category.name.it, slug: category.slug, kind: 'food', order: index * 10 },
    })
    await payload.update({
      collection: 'menu-categories',
      id: cat.id,
      locale: 'en',
      context: ctx(),
      data: { name: category.name.en },
    })

    for (const item of category.items) {
      order += 10
      const doc = await payload.create({
        collection: 'menu-items',
        locale: 'it',
        context: ctx(),
        data: {
          name: item.it,
          description: item.descriptionIt,
          category: cat.id,
          image: item.image ? m(item.image) : undefined,
          featured: Boolean(item.featured),
          verified: true,
          available: true,
          order,
          _status: 'published',
          sourceNote: `${SOURCE} Menu page modified 2026-02-24, section "${category.source}". No price published.${
            item.image ? ' Photo matched to the dish from what it shows: please confirm.' : ''
          }`,
        },
      })
      if (item.en) {
        await payload.update({
          collection: 'menu-items',
          id: doc.id,
          locale: 'en',
          context: ctx(),
          data: { name: item.en, _status: 'published' },
        })
      }
    }
  }
  log(`${order / 10} menu items created`)

  // --- Gallery -------------------------------------------------------------
  for (const [index, photo] of PHOTOS.entries()) {
    if (!photo.gallery) continue
    const name = photo.file.replace(/\.jpg$/, '')
    const featuredAt = GALLERY_FEATURED.indexOf(name)
    await payload.create({
      collection: 'gallery-images',
      context: ctx(),
      data: {
        title: name,
        image: m(name),
        category: photo.gallery,
        featured: featuredAt >= 0,
        order: featuredAt >= 0 ? featuredAt : 100 + index,
      },
    })
  }
  log('Gallery created')

  // --- Pages ---------------------------------------------------------------
  type PageSeed = {
    key:
      | 'our-story'
      | 'menu'
      | 'gallery'
      | 'contact'
      | 'location'
      | 'reservations'
      | 'privacy'
      | 'cookies'
    it: { title: string; intro?: string; meta?: string; layout?: Record<string, unknown>[] }
    en: { title: string; intro?: string; meta?: string; layout?: Record<string, unknown>[] }
  }
  const imageText = (
    heading: string,
    paragraphs: string[],
    image: number,
    imagePosition: 'left' | 'right',
    eyebrow?: string,
  ) => ({
    blockType: 'imageText',
    eyebrow,
    heading,
    content: richText(paragraphs),
    image,
    imagePosition,
  })
  const textBlock = (blocks: Parameters<typeof richText>[0], heading?: string) => ({
    blockType: 'text',
    heading,
    content: richText(blocks),
  })

  const pages: PageSeed[] = [
    {
      key: 'our-story',
      it: {
        title: 'La nostra storia',
        intro: COPY.about.it,
        meta: 'DeRos, ristorante di pesce in Via Romagnosi a Milano dal 2016: la nostra storia e la nostra cucina.',
        layout: [
          imageText(
            'Dal 2016, a Milano',
            [COPY.about.it, COPY.mission.it],
            m('deros-9'),
            'right',
            'La nostra storia',
          ),
          imageText('La nostra cucina', [COPY.menuIntro.it], m('deros-27'), 'left', 'Filosofia'),
        ],
      },
      en: {
        title: 'Our story',
        intro: COPY.about.en,
        meta: 'DeRos, a seafood restaurant on Via Romagnosi in Milan since 2016: our story and our cuisine.',
        layout: [
          imageText(
            'Since 2016, in Milan',
            [COPY.about.en, COPY.mission.en],
            m('deros-9'),
            'right',
            'Our story',
          ),
          imageText('Our cuisine', [COPY.menuIntro.en], m('deros-27'), 'left', 'Philosophy'),
        ],
      },
    },
    {
      key: 'menu',
      it: {
        title: 'Menù',
        intro: COPY.menuIntro.it,
        meta: 'Il menù di DeRos Milano: crudi di mare, antipasti, primi, secondi di pesce e dolci.',
        layout: [
          textBlock([
            'Per informazioni su allergeni e intolleranze, rivolgiti al personale di sala.',
          ]),
        ],
      },
      en: {
        title: 'Menu',
        intro: COPY.menuIntro.en,
        meta: 'The DeRos Milano menu: raw seafood, starters, pasta, fish main courses and desserts.',
        layout: [
          textBlock(['For information on allergens and intolerances, please ask our staff.']),
        ],
      },
    },
    {
      key: 'gallery',
      it: {
        title: 'Galleria',
        intro: 'La sala, la cucina e il servizio di DeRos.',
        meta: 'Foto di DeRos Milano: la sala, i piatti di pesce e il servizio dei vini.',
      },
      en: {
        title: 'Gallery',
        intro: 'The dining room, the kitchen and the service at DeRos.',
        meta: 'Photos of DeRos Milano: the dining room, seafood dishes and wine service.',
      },
    },
    {
      key: 'contact',
      it: {
        title: 'Contatti',
        intro: 'Per informazioni o richieste particolari scrivici o chiamaci.',
        meta: 'Contatta DeRos Milano: telefono, indirizzo e modulo di contatto.',
      },
      en: {
        title: 'Contact',
        intro: 'For information or special requests, write to us or give us a call.',
        meta: 'Contact DeRos Milano: phone, address and contact form.',
      },
    },
    {
      key: 'location',
      it: {
        title: 'Dove siamo',
        intro: 'DeRos si trova in Via Romagnosi 4, nel centro di Milano.',
        meta: 'Dove si trova DeRos: Via Romagnosi 4, 20121 Milano. Indirizzo, orari e mappa.',
      },
      en: {
        title: 'Location',
        intro: 'DeRos is at Via Romagnosi 4, in the centre of Milan.',
        meta: 'Where to find DeRos: Via Romagnosi 4, 20121 Milan. Address, opening hours and map.',
      },
    },
    {
      key: 'reservations',
      it: {
        title: 'Prenota un tavolo',
        intro: 'Prenota online, inviaci una richiesta o chiamaci.',
        meta: 'Prenota un tavolo da DeRos Milano, ristorante di pesce in Via Romagnosi 4.',
      },
      en: {
        title: 'Book a table',
        intro: 'Book online, send us a request or give us a call.',
        meta: 'Book a table at DeRos Milano, seafood restaurant at Via Romagnosi 4.',
      },
    },
    {
      key: 'privacy',
      it: {
        title: PRIVACY.it.title,
        intro: PRIVACY.it.intro,
        layout: [textBlock(PRIVACY.it.body)],
      },
      en: {
        title: PRIVACY.en.title,
        intro: PRIVACY.en.intro,
        layout: [textBlock(PRIVACY.en.body)],
      },
    },
    {
      key: 'cookies',
      it: {
        title: COOKIES.it.title,
        intro: COOKIES.it.intro,
        layout: [textBlock(COOKIES.it.body)],
      },
      en: {
        title: COOKIES.en.title,
        intro: COOKIES.en.intro,
        layout: [textBlock(COOKIES.en.body)],
      },
    },
  ]

  for (const page of pages) {
    const doc = await payload.create({
      collection: 'pages',
      locale: 'it',
      context: ctx(),
      data: {
        key: page.key,
        title: page.it.title,
        intro: page.it.intro,
        meta: { description: page.it.meta },
        layout: page.it.layout as never,
        needsReview: true,
        _status: 'published',
        sourceNote:
          page.key === 'privacy' || page.key === 'cookies'
            ? 'Draft written for this website; requires legal review and the data controller details.'
            : `${SOURCE} Italian text is a draft translation of the English original.`,
      },
    })
    // Same blocks, English text: keep each block's id so only the localised fields change.
    const enLayout = page.en.layout?.map((block, i) => ({ ...block, id: doc.layout?.[i]?.id }))
    await payload.update({
      collection: 'pages',
      id: doc.id,
      locale: 'en',
      context: ctx(),
      data: {
        title: page.en.title,
        intro: page.en.intro,
        meta: { description: page.en.meta },
        ...(enLayout ? { layout: enLayout as never } : {}),
        _status: 'published',
      },
    })
  }
  log(`${pages.length} pages created`)

  return 'seeded'
}

/**
 * Creates the first Super Admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD when the
 * database has no users yet. This closes the window in which anyone reaching a fresh
 * deployment's /admin could register the first (Super Admin) account.
 * The password is never logged.
 */
export async function ensureSuperAdmin(
  payload: Payload,
): Promise<'created' | 'exists' | 'not-configured'> {
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!email || !password) return 'not-configured'
  const users = await payload.count({ collection: 'users', overrideAccess: true })
  if (users.totalDocs > 0) return 'exists'
  await payload.create({
    collection: 'users',
    overrideAccess: true,
    context: ctx(),
    data: { email, password, name: 'Super Admin', role: 'superAdmin' },
  })
  payload.logger.info(`[seed] Super Admin ${email} created`)
  return 'created'
}

/** True when the seed photos are present (they are not needed at runtime). */
export const seedAssetsAvailable = () => fs.existsSync(path.join(ASSETS, 'photos'))
