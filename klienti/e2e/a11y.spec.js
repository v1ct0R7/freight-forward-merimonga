import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { freshStart, login } from './helpers'

/** Fails on serious or critical axe violations (WCAG 2.2 AA rule set). */
async function audit(page, name) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    // Decorative WebGL canvas and the poster behind it are aria-hidden; text over them is checked separately.
    .exclude('canvas')
    .analyze()
  const bad = result.violations.filter((v) => ['serious', 'critical'].includes(v.impact))
  const summary = bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => `${n.target.join(' ')} ${(n.failureSummary ?? '').replace(/\s+/g, ' ').slice(0, 220)}`).join(' | ')}`)
  expect(summary, `${name}: axe violations`).toEqual([])
}

const PUBLIC = ['/', '/hyr', '/regjistrohu', '/rivendos-fjalekalimin', '/gjurmo', '/gjurmo/DRG-2026-000101', '/nuk-ekziston']
const PORTAL = ['/app', '/app/dergese-e-re', '/app/dergesat', '/app/dergesat/s101', '/app/adresat', '/app/profili']

test.describe('accessibility (axe)', () => {
  for (const path of PUBLIC) {
    test(`public ${path}`, async ({ page }) => {
      await freshStart(page)
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      await audit(page, path)
    })
  }

  test('portal pages', async ({ page }) => {
    await freshStart(page)
    await login(page)
    for (const path of PORTAL) {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      await audit(page, path)
    }
  })

  test('wizard with errors shown', async ({ page }) => {
    await freshStart(page)
    await login(page)
    await page.goto('/app/dergese-e-re')
    await page.getByRole('button', { name: 'Vazhdo' }).click()
    await expect(page.getByRole('heading', { name: /Kontrollo \d+ fusha/ })).toBeVisible()
    await audit(page, 'wizard errors')
  })
})
