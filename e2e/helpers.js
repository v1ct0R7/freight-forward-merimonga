import { expect } from '@playwright/test'

export const DEMO = { email: 'demo@dergesa.example', password: 'fjalekalim-shembull' }

/** Each test starts from a clean mock database and no drafts. */
export async function freshStart(page) {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
}

export async function login(page, { email, password } = DEMO) {
  await page.goto('/hyr')
  await page.getByLabel('Email').fill(email)
  await page.locator('#f-password').fill(password)
  await page.getByRole('button', { name: 'Hyr', exact: true }).click()
  await expect(page).toHaveURL(/\/app/)
}

export async function pickPlace(page, id, text, option) {
  const box = page.locator(`#${id}`)
  await box.fill(text)
  await page.getByRole('option', { name: option }).first().click()
}

export async function fillLine(page, i, { q, l, w, h, kg }) {
  const p = `#f-packages-lines-${i}-`
  await page.locator(`${p}quantity`).fill(String(q))
  await page.locator(`${p}length`).fill(String(l))
  await page.locator(`${p}width`).fill(String(w))
  await page.locator(`${p}height`).fill(String(h))
  await page.locator(`${p}weight`).fill(String(kg))
}

export async function fillParty(page, prefix, data) {
  for (const [k, v] of Object.entries(data)) {
    await page.locator(`#f-parties-${prefix}-${k}`).fill(v)
  }
}

/** Full-page screenshot into $SHOTS (only when that variable is set). */
export async function shot(page, name) {
  if (!process.env.SHOTS) return
  await page.waitForTimeout(400)
  const w = page.viewportSize().width
  await page.screenshot({ path: `${process.env.SHOTS}/${name}-${w}.png`, fullPage: true })
}
