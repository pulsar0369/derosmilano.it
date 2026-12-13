import { expect, test } from '@playwright/test'

import { dateInDays, humanPause } from './helpers'

test.describe('homepage', () => {
  test('shows the hero, sections and structured data from the CMS', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/DeRos/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'it')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/L'arte del mare\./i)
    await expect(page.getByRole('heading', { name: 'Il mare, nel piatto' })).toBeVisible()
    // No testimonials are approved, so the section must not exist.
    await expect(page.getByRole('heading', { name: 'Dicono di noi' })).toHaveCount(0)

    const jsonLd = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}',
    )
    expect(jsonLd['@type']).toContain('Restaurant')
    expect(jsonLd.address.streetAddress).toBe('Via Romagnosi, 4')
    // Hours are not confirmed yet, so they must not be published as structured data.
    expect(jsonLd.openingHoursSpecification).toBeUndefined()
  })

  test('tells search engines not to index the staging site', async ({ page, request }) => {
    const response = await page.goto('/')
    expect(response?.headers()['x-robots-tag']).toContain('noindex')
    expect(response?.headers()['content-security-policy']).toContain("frame-ancestors 'self'")
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toMatch(/Disallow: \//)
  })
})

test.describe('navigation and languages', () => {
  test('switches language and keeps the same page', async ({ page, isMobile }) => {
    await page.goto('/menu')
    if (isMobile) await page.getByRole('button', { name: /Apri il menu/ }).click()
    await page.getByRole('link', { name: 'EN – English' }).first().click()
    await expect(page).toHaveURL(/\/en\/menu$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')

    await page.goto('/en/contact')
    if (isMobile) await page.getByRole('button', { name: /Open navigation/ }).click()
    await page.getByRole('link', { name: 'IT – Italiano' }).first().click()
    await expect(page).toHaveURL(/\/contatti$/)
  })

  test('keeps old WordPress URLs working', async ({ page }) => {
    await page.goto('/homepage/')
    await expect(page).toHaveURL(/\/$/)
    await page.goto('/contatti/')
    await expect(page).toHaveURL(/\/contatti$/)
    await page.goto('/dove-siamo/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dove siamo')
  })

  test('shows a localised 404 page', async ({ page }) => {
    const response = await page.goto('/en/does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  })
})

test('mobile menu works with the keyboard', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('/')
  // The button's name changes from "Apri…" to "Chiudi…", so find it by what it controls.
  const toggle = page.locator('header button[aria-controls]')
  await expect(toggle).toHaveAccessibleName(/Apri il menu/)
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(toggle).toHaveAccessibleName(/Chiudi il menu/)
  const panel = page.locator(`#${await toggle.getAttribute('aria-controls')}`.replace(/:/g, '\\:'))
  await expect(panel.getByRole('link').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(toggle).toBeFocused()
})

test('menu shows the published dishes without invented prices', async ({ page }) => {
  await page.goto('/menu')
  await expect(page.getByRole('heading', { name: 'Antipasti' })).toBeVisible()
  await expect(page.getByText('Carpaccio di tonno rosso con wasabi fresco').first()).toBeVisible()
  await expect(page.locator('main')).not.toContainText('€')
  await page.goto('/en/menu')
  await expect(page.getByText('Red Tuna carpaccio with fresh wasabi').first()).toBeVisible()
})

test('WhatsApp button says “coming soon” and never opens WhatsApp without a number', async ({
  page,
}) => {
  await page.goto('/')
  // No number is set in the CMS: there must be no wa.me link anywhere.
  await expect(page.locator('a[href^="https://wa.me/"]')).toHaveCount(0)

  const button = page.getByRole('button', { name: 'WhatsApp: in arrivo' })
  await expect(button).toBeVisible()
  await button.click()
  const note = page.locator('#whatsapp-pending')
  await expect(note).toBeVisible()
  await expect(note.getByText('WhatsApp in arrivo')).toBeVisible()
  await expect(note.getByRole('link', { name: /Chiamaci al \+39 02 3651 7680/ })).toHaveAttribute(
    'href',
    'tel:+390236517680',
  )
  await expect(note.getByRole('link', { name: 'Scrivici dal modulo contatti' })).toHaveAttribute(
    'href',
    '/contatti',
  )

  await page.keyboard.press('Escape')
  await expect(note).toBeHidden()
})

test('map loads from Google only after a click', async ({ page }) => {
  await page.goto('/dove-siamo')
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.getByRole('button', { name: 'Mostra la mappa' }).click()
  await expect(page.locator('iframe')).toHaveAttribute('src', /^https:\/\/www\.google\.com\/maps/)
})

test('gallery lightbox opens and closes with the keyboard', async ({ page }) => {
  await page.goto('/galleria')
  await page
    .getByRole('button', { name: /^Ingrandisci/ })
    .first()
    .click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText('2 di')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test.describe('reservations', () => {
  test('links to the existing SevenRooms booking page', async ({ page }) => {
    await page.goto('/prenota')
    const link = page.getByRole('link', { name: /Prenota con SevenRooms/ })
    await expect(link).toHaveAttribute(
      'href',
      'https://www.sevenrooms.com/reservations/ristorantederos',
    )
    await expect(link).toHaveAttribute('target', '_blank')
  })

  test('validates the request form and never presents a request as confirmed', async ({ page }) => {
    await page.goto('/prenota')
    await expect(
      page.getByText('Questa è una richiesta, non una prenotazione confermata'),
    ).toBeVisible()

    await humanPause(page)
    await page.getByRole('button', { name: 'Invia la richiesta' }).click()
    await expect(
      page.getByRole('alert').filter({ hasText: 'Controlla i campi evidenziati' }),
    ).toBeVisible()
    await expect(page.getByText('Scegli una data valida.')).toBeVisible()
    await expect(page.getByLabel(/Nome e cognome/)).toHaveAttribute('aria-invalid', 'true')

    await page.getByLabel(/^Data/).fill(dateInDays(7))
    await page.getByLabel(/Orario preferito/).selectOption('20:00')
    await page.getByLabel(/^Ospiti/).selectOption('2')
    await page.getByLabel(/Nome e cognome/).fill('Test E2E')
    await page.getByLabel(/^Email/).fill('e2e@test.example')
    await page.getByLabel(/^Telefono/).fill('+39 333 123 4567')
    await page.getByLabel(/Ho letto/).check()
    await humanPause(page)
    await page.getByRole('button', { name: 'Invia la richiesta' }).click()

    await expect(page).toHaveURL(/\/prenota\/inviata$/)
    await expect(page.getByRole('heading', { name: 'Richiesta inviata' })).toBeVisible()
    await expect(page.getByText('La prenotazione non è ancora confermata')).toBeVisible()
  })
})

test('contact form sends a message', async ({ page }) => {
  await page.goto('/en/contact')
  await page.getByLabel(/^Name/).fill('Test E2E')
  await page.getByLabel(/^Email/).fill('e2e@test.example')
  await page.getByLabel(/^Subject/).fill('Private dinner')
  await page.getByLabel(/^Message/).fill('Hello, do you host private dinners for twelve?')
  await page.getByLabel(/I have read/).check()
  await humanPause(page)
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('status')).toContainText('your message has been sent')
})
