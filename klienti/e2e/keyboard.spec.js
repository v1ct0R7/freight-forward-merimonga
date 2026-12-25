import { test, expect } from '@playwright/test'
import { freshStart } from './helpers'

/** Presses Tab until the locator has focus: proves it is reachable without a mouse. */
async function tabTo(page, locator, { max = 80, back = false } = {}) {
  for (let i = 0; i < max; i++) {
    if (await locator.evaluate((el) => el === document.activeElement).catch(() => false)) return
    await page.keyboard.press(back ? 'Shift+Tab' : 'Tab')
  }
  throw new Error(`Could not reach ${locator} with the keyboard`)
}

async function typeInto(page, locator, text) {
  await tabTo(page, locator)
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type(text)
}

async function pickPlaceByKeyboard(page, id, text) {
  await typeInto(page, page.locator(`#${id}`), text)
  await expect(page.getByRole('option').first()).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
}

test('the whole flow works with the keyboard only', async ({ page }) => {
  await freshStart(page)

  // Log in
  await page.goto('/hyr')
  await typeInto(page, page.getByLabel('Email'), 'demo@dergesa.example')
  await typeInto(page, page.locator('#f-password'), 'fjalekalim-shembull')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/app/)

  // Wizard, step 1
  await tabTo(page, page.getByRole('link', { name: 'Dërgesë e re' }).first())
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/dergese-e-re/)
  await pickPlaceByKeyboard(page, 'f-route-origin', 'Durr')
  await pickPlaceByKeyboard(page, 'f-route-destination', 'Prizr')
  await typeInto(page, page.locator('#f-route-incotermPlace'), 'Magazina e shitësit')
  await page.keyboard.press('Enter')

  // Step 2: one line, then a second through the keyboard
  await expect(page.getByRole('heading', { name: 'Paketat', level: 2 })).toBeFocused()
  for (const [k, v] of [['quantity', '1'], ['length', '120'], ['width', '80'], ['height', '120'], ['weight', '300']]) {
    await typeInto(page, page.locator(`#f-packages-lines-0-${k}`), v)
  }
  await tabTo(page, page.getByRole('button', { name: 'Shto paketë' }))
  await page.keyboard.press('Enter')
  for (const [k, v] of [['quantity', '2'], ['length', '50'], ['width', '40'], ['height', '30'], ['weight', '8']]) {
    await typeInto(page, page.locator(`#f-packages-lines-1-${k}`), v)
  }
  await expect(page.getByRole('complementary', { name: 'Rezultati' }).getByTestId('chargeable')).toContainText('kg')
  await tabTo(page, page.getByRole('button', { name: 'Vazhdo' }))
  await page.keyboard.press('Enter')

  // Step 3
  await typeInto(page, page.locator('#f-goods-description'), 'Rafte metalike')
  await typeInto(page, page.locator('#f-goods-value'), '2400')
  await page.keyboard.press('Enter')

  // Step 4: choose individuals so no tax numbers are needed
  for (const party of ['sender', 'receiver']) {
    // Radio groups take one Tab stop; arrow keys move the choice.
    await tabTo(page, page.locator(`#f-parties-${party}-business`))
    // Held for a moment like a real key press: Radix selects on focus only while the arrow is down.
    await page.keyboard.press('ArrowRight', { delay: 60 })
    await expect(page.locator(`#f-parties-${party}-individual`)).toBeChecked()
  }
  const fill = { contact: 'Ema Shembull', phone: '069 000 0002', email: 'ema@dergesa.example', street: 'Rruga Prova 3', city: 'Durrës', postalCode: '2001' }
  for (const [k, v] of Object.entries(fill)) await typeInto(page, page.locator(`#f-parties-sender-${k}`), v)
  const fill2 = { contact: 'Ilir Prova', phone: '+383 44 000 002', email: 'ilir@dergesa.example', street: 'Rruga Prova 4', city: 'Prizren', postalCode: '20000' }
  for (const [k, v] of Object.entries(fill2)) await typeInto(page, page.locator(`#f-parties-receiver-${k}`), v)
  await tabTo(page, page.getByRole('button', { name: 'Vazhdo' }))
  await page.keyboard.press('Enter')

  // Step 5
  await tabTo(page, page.locator('#f-review-confirmCorrect'))
  await page.keyboard.press('Space')
  await tabTo(page, page.locator('#f-review-confirmNoProhibited'))
  await page.keyboard.press('Space')
  await tabTo(page, page.getByTestId('request-quote'))
  await page.keyboard.press('Enter')

  // Quote: accept with the keyboard
  await expect(page).toHaveURL(/\/app\/oferta\//)
  await tabTo(page, page.getByTestId('accept-quote'))
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await tabTo(page, page.getByTestId('confirm-accept'))
  await page.keyboard.press('Enter')
  const toast = page.getByText(/Dërgesa DRG-\d{4}-\d{6} u krijua/)
  await expect(toast).toBeVisible()
  const number = (await toast.innerText()).match(/DRG-\d{4}-\d{6}/)[0]

  // Track through the public form
  await page.goto('/gjurmo')
  await typeInto(page, page.getByLabel('Numri i gjurmimit'), number)
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(`/gjurmo/${number}`))
  await expect(page.getByText('Konfirmuar').first()).toBeVisible()
})

test('the skip link is the first stop on the main page', async ({ page }) => {
  await freshStart(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Kalo te përmbajtja' })).toBeFocused()
})

test('focus is visible on interactive elements', async ({ page }) => {
  await freshStart(page)
  await page.goto('/hyr')
  // The popup puts the focus in the first field and keeps Tab inside.
  await expect(page.getByLabel('Email')).toBeFocused()
  const ring = () => page.evaluate(() => {
    const s = getComputedStyle(document.activeElement)
    return s.outlineStyle !== 'none' || s.boxShadow !== 'none'
  })
  // Every control on the sign-in page shows a ring when reached by Tab.
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    const tag = await page.evaluate(() => document.activeElement.tagName)
    expect(await page.evaluate(() => Boolean(document.activeElement.closest('[role=dialog]')))).toBe(true)
    expect(await ring(), `focus ring on stop ${i + 1} (${tag})`).toBe(true)
  }
})
