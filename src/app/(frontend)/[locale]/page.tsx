import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { Dishes } from '@/components/home/Dishes'
import { Experience } from '@/components/home/Experience'
import { GalleryPreview } from '@/components/home/GalleryPreview'
import { Hero } from '@/components/home/Hero'
import { Intro } from '@/components/home/Intro'
import { MenuPreview } from '@/components/home/MenuPreview'
import { Philosophy } from '@/components/home/Philosophy'
import { Testimonials } from '@/components/home/Testimonials'
import { Visit } from '@/components/home/Visit'
import { JsonLd } from '@/components/seo/JsonLd'
import { routing } from '@/i18n/routing'
import {
  getFeaturedMenuItems,
  getGalleryImages,
  getHomePage,
  getMenu,
  getOpeningHours,
  getReservationSettings,
  getRestaurantInfo,
  getSeoDefaults,
  getSocialLinks,
  getTestimonials,
} from '@/lib/queries'
import { buildMetadata, buildRestaurantJsonLd } from '@/lib/seo'

/** Rebuilt in the background at most every hour; CMS changes revalidate it immediately. */
export const revalidate = 3600

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const [home, seo, info] = await Promise.all([getHomePage(locale), getSeoDefaults(locale), getRestaurantInfo(locale)])
  return {
    ...buildMetadata({
      locale,
      href: '/',
      title: home.meta?.title || `${seo.siteName}${info.tagline ? ` · ${info.tagline}` : ''}`,
      description: home.meta?.description || seo.defaultDescription,
      image: home.meta?.image || seo.ogImage || home.hero?.image,
      siteName: seo.siteName,
    }),
    // The homepage title is complete on its own (no " · DeRos Milano" suffix).
    title: { absolute: home.meta?.title || `${seo.siteName}${info.tagline ? ` · ${info.tagline}` : ''}` },
  }
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const [home, info, hours, reservations, dishes, menu, gallery, testimonials, social] = await Promise.all([
    getHomePage(locale),
    getRestaurantInfo(locale),
    getOpeningHours(locale),
    getReservationSettings(locale),
    getFeaturedMenuItems(locale),
    getMenu(locale),
    getGalleryImages(locale, true),
    getTestimonials(locale),
    getSocialLinks(),
  ])

  return (
    <>
      <JsonLd
        data={buildRestaurantJsonLd({
          info,
          hours,
          reservations,
          locale,
          image: home.hero?.image,
          sameAs: (social.links ?? []).map((l) => l.url),
        })}
      />
      <Hero hero={home.hero} />
      <Intro intro={home.intro} />
      <Dishes section={home.dishes} items={dishes} />
      <Philosophy section={home.philosophy} />
      <Experience section={home.experience} />
      <MenuPreview section={home.menuPreview} menu={menu} />
      <Testimonials section={home.testimonials} items={testimonials} locale={locale} />
      <GalleryPreview section={home.gallery} images={gallery} />
      <Visit section={home.visit} info={info} hours={hours} locale={locale} />
    </>
  )
}
