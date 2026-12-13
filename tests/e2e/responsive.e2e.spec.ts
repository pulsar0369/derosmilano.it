import { expect, test } from '@playwright/test'

import { PAGES } from './helpers'

const WIDTHS = [375, 390, 430, 768, 1024, 1440, 1920]

/** No page may scroll sideways at any of the required widths. Screenshots are kept for visual review. */
test.describe('responsive layout', () => {
  test.skip(({ isMobile }) => isMobile, 'runs once, in the desktop project')

  for (const width of WIDTHS) {
    test(`no horizontal overflow at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 })
      const overflowing: string[] = []
      for (const path of PAGES.filter((p) => !p.startsWith('/en') || p === '/en')) {
        await page.goto(path)
        const extra = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        )
        if (extra > 0) overflowing.push(`${path} (+${extra}px)`)
        if (path === '/' || path === '/menu' || path === '/prenota') {
          await page.screenshot({
            path: testInfo.outputPath(
              `${width}${path === '/' ? '-home' : path.replace(/\//g, '-')}.png`,
            ),
            fullPage: false,
          })
        }
      }
      expect(overflowing).toEqual([])
    })
  }
})
