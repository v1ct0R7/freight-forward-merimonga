import { test, expect } from '@playwright/test'
import { freshStart, DEMO } from './helpers'

/** Makes every WebGL context request fail, as on a machine without GPU support. */
async function disableWebGL(page) {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (String(type).startsWith('webgl')) return null
      return original.call(this, type, ...rest)
    }
  })
}

function collectErrors(page) {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    // The R3F clock deprecation notice is a warning, not an error, and not ours.
    if (m.type() === 'error') errors.push(m.text())
  })
  return errors
}

test.describe('landing', () => {
  test('calculator example comes from the engine: 20 kg real, 32 kg volumetric, 32 kg chargeable', async ({ page }) => {
    await freshStart(page)
    await page.goto('/')
    const calc = page.locator('#calc-title').locator('..')
    await calc.scrollIntoViewIfNeeded()
    await expect(page.getByTestId('calc-real')).toHaveText('20 kg')
    await expect(page.getByTestId('calc-volumetric')).toHaveText('32 kg')
    await expect(page.getByTestId('calc-chargeable')).toHaveText('32 kg')
    // No price on the landing page.
    await expect(calc).not.toContainText(/€|EUR|ALL\b|Lekë/)
  })

  test('a mode card leads through sign-in into the wizard with that mode', async ({ page }) => {
    await freshStart(page)
    await page.goto('/')
    const tab = page.getByRole('tab', { name: 'Ajër' })
    await tab.scrollIntoViewIfNeeded()
    await tab.click()
    const air = page.locator(`a[href="/hyr?next=${encodeURIComponent('/app/dergese-e-re?menyra=air')}"]`).first()
    await air.scrollIntoViewIfNeeded()
    await air.click()
    await expect(page).toHaveURL(/\/hyr\?next=/)
    // The login is a popup in the middle, half of the screen wide, the landing page stays behind it.
    const popup = page.getByTestId('auth-popup')
    await expect(popup).toBeVisible()
    await page.waitForTimeout(600)
    const { x, width } = await popup.boundingBox()
    const screen = page.viewportSize().width
    if (screen >= 768) {
      expect(width / screen).toBeGreaterThan(0.45)
      expect(width / screen).toBeLessThan(0.52)
      expect(Math.abs(x + width / 2 - screen / 2)).toBeLessThan(10) // in the middle
    }
    await page.getByLabel('Email').fill(DEMO.email)
    await page.locator('#f-password').fill(DEMO.password)
    await page.getByRole('button', { name: 'Hyr', exact: true }).click()
    await expect(page).toHaveURL(/\/app\/dergese-e-re\?menyra=air/)
    await expect(page.locator('#mode-air')).toBeChecked()
  })

  test('closing the popup returns to the same place on the page', async ({ page }) => {
    await freshStart(page)
    await page.goto('/')
    await page.locator('#calc-title').scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    const before = await page.evaluate(() => window.scrollY)
    await page.getByTestId('nav-cta').click()
    await expect(page.getByTestId('auth-popup')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('auth-popup')).toHaveCount(0)
    await expect(page).toHaveURL(/\/$/)
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - before)).toBeLessThan(5)
  })

  test('with WebGL unavailable the page shows still frames and no errors', async ({ page }) => {
    await disableWebGL(page)
    const errors = collectErrors(page)
    await freshStart(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.getByTestId('hero-3d')).toHaveCount(0)
    await page.locator('#calc-title').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('calc-chargeable')).toHaveText('32 kg')
    expect(errors).toEqual([])
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('landing: no pinned hero, no canvas, text is shown in full', async ({ page }) => {
    const errors = collectErrors(page)
    await freshStart(page)
    await page.goto('/')
    const h1 = page.getByRole('heading', { level: 1 })
    await expect(h1).toBeVisible()
    await expect(page.getByTestId('hero-3d')).toHaveCount(0)
    await page.waitForTimeout(1500)
    await expect(page.locator('canvas')).toHaveCount(0)
    // Step copy is not split into fading characters.
    await page.locator('#steps-title, [aria-labelledby="steps-title"]').first().scrollIntoViewIfNeeded().catch(() => {})
    const faded = await page.evaluate(() => [...document.querySelectorAll('[data-split] *')].filter((el) => Number(getComputedStyle(el).opacity) < 1).length)
    expect(faded).toBe(0)
    expect(errors).toEqual([])
  })
})

test.describe('without WebGL, other pages', () => {
  test('tracking and wizard work without a map', async ({ page }) => {
    await disableWebGL(page)
    const errors = collectErrors(page)
    await freshStart(page)
    await page.goto('/gjurmo/DRG-2026-000101')
    await expect(page.getByText('DRG-2026-000101').first()).toBeVisible()
    await expect(page.locator('canvas.mapboxgl-canvas')).toHaveCount(0)

    await page.goto('/hyr')
    await page.getByLabel('Email').fill(DEMO.email)
    await page.locator('#f-password').fill(DEMO.password)
    await page.getByRole('button', { name: 'Hyr', exact: true }).click()
    await expect(page).toHaveURL(/\/app/)
    await page.goto('/app/dergese-e-re')
    await page.locator('#f-route-origin').fill('Durr')
    await expect(page.getByRole('option').first()).toBeVisible()
    expect(errors).toEqual([])
  })
})

test.describe('English', () => {
  test('language switch changes the interface and is remembered', async ({ page }) => {
    await freshStart(page)
    await page.goto('/hyr')
    await page.getByRole('button', { name: /English/ }).first().click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('button', { name: 'Log in', exact: true })).toBeVisible()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await page.getByLabel('Email').fill(DEMO.email)
    await page.locator('#f-password').fill(DEMO.password)
    await page.getByRole('button', { name: 'Log in', exact: true }).click()
    await expect(page).toHaveURL(/\/app/)
    await page.goto('/app/dergese-e-re')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.locator('main')).not.toContainText('Vazhdo')
  })
})
