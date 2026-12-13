import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { PAGES } from './helpers'

/** WCAG 2.2 A/AA automated checks on every page (manual checks are still needed for full conformance). */
for (const path of PAGES) {
  test(`no accessibility violations on ${path}`, async ({ page }) => {
    await page.goto(path)
    // Check the final state, not text half-way through its fade-in animation. Scroll-linked
    // photo reveals only finish when scrolled to; they clip images, never text.
    await page.waitForFunction(() =>
      document
        .getAnimations()
        .every((a) => a.timeline !== document.timeline || a.playState === 'finished'),
    )
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    const summary = results.violations.map(
      (v) =>
        `${v.impact} ${v.id}: ${v.nodes
          .map((n) => n.target.join(' '))
          .slice(0, 3)
          .join(' | ')}`,
    )
    expect(summary).toEqual([])
  })
}
