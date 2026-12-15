import { test, expect } from '@playwright/test'
import { freshStart, login, shot } from './helpers'

// Screenshots for review. Runs only when SHOTS is set.
test.skip(!process.env.SHOTS, 'set SHOTS=<dir> to take screenshots')

/** Scrolls to the bottom in steps so lazy images and scroll effects load, then back to the top. */
async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight)
  const vh = page.viewportSize().height
  for (let y = 0; y < h; y += Math.round(vh * 0.7)) {
    await page.mouse.wheel(0, Math.round(vh * 0.7))
    await page.waitForTimeout(120)
  }
  await page.waitForTimeout(600)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(600)
}

const PUBLIC = [['landing', '/'], ['login', '/hyr'], ['register', '/regjistrohu'], ['track-search', '/gjurmo'], ['track-result', '/gjurmo/DRG-2026-000101'], ['not-found', '/nuk-ekziston']]
const PORTAL = [['portal-overview', '/app'], ['portal-shipments', '/app/dergesat'], ['portal-shipment', '/app/dergesat/s101'], ['portal-addresses', '/app/adresat'], ['portal-profile', '/app/profili'], ['wizard-route', '/app/dergese-e-re']]

test('public pages', async ({ page }) => {
  test.setTimeout(180_000)
  await freshStart(page)
  for (const [name, path] of PUBLIC) {
    await page.goto(path)
    await expect(page.locator('main').first()).toBeVisible()
    await scrollThrough(page)
    await shot(page, name)
  }
})

test('portal pages', async ({ page }) => {
  test.setTimeout(180_000)
  await freshStart(page)
  await login(page)
  for (const [name, path] of PORTAL) {
    await page.goto(path)
    await expect(page.locator('main').first()).toBeVisible()
    await scrollThrough(page)
    await shot(page, name)
  }
})

test('landing hero frames', async ({ page }) => {
  test.skip(page.viewportSize().width < 768, 'phones get the still hero, covered by the full-page shot')
  await freshStart(page)
  await page.goto('/')
  await page.waitForTimeout(2500)
  const vh = page.viewportSize().height
  for (const [i, f] of [0, 0.35, 0.7, 1].entries()) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(f * vh * 2))
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${process.env.SHOTS}/hero-${i}-${page.viewportSize().width}.png` })
  }
})
