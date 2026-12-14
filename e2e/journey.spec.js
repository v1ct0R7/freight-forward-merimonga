import { test, expect } from '@playwright/test'
import { shot, freshStart, login, pickPlace, fillLine, fillParty } from './helpers'

test('register, then log in', async ({ page }) => {
  await freshStart(page)
  await page.goto('/regjistrohu')
  await page.getByText('Individ', { exact: true }).click()
  await page.locator('#f-name').fill('Bora Provë')
  await page.locator('#f-email').fill('bora.prove@dergesa.example')
  await page.locator('#f-phone').fill('069 123 4567')
  await page.locator('#f-password').fill('nje fjali e gjate prove')
  await page.locator('#f-terms').check()
  await page.getByRole('button', { name: 'Krijo llogarinë' }).click()
  // The mock API confirms the account at once; a real backend may ask for email confirmation first.
  await expect(page).toHaveURL(/\/app/)
  await expect(page.getByRole('heading', { name: 'Mirë se erdhe, Bora' })).toBeVisible()
  // Below 1024 px the portal navigation sits in a menu sheet.
  if (page.viewportSize().width < 1024) await page.getByRole('button', { name: 'Menyja' }).click()
  await page.getByRole('button', { name: 'Dil' }).click()
  await expect(page).toHaveURL(/\/hyr|\/$/)
  await login(page, { email: 'bora.prove@dergesa.example', password: 'nje fjali e gjate prove' })
})

test('create a shipment with two package lines, get a quote, accept it and track it', async ({ page }) => {
  await freshStart(page)
  await login(page)
  await page.goto('/app/dergese-e-re')

  // Step 1: route
  await pickPlace(page, 'f-route-origin', 'Tir', /Tiranë/)
  await pickPlace(page, 'f-route-destination', 'Pri', /Prishtinë/)
  await page.locator('#f-route-incotermPlace').fill('Magazina e shitësit, Tiranë')
  await page.getByRole('button', { name: 'Vazhdo' }).click()

  // Step 2: two package lines
  await expect(page.getByRole('heading', { name: 'Paketat', level: 2 })).toBeFocused()
  await fillLine(page, 0, { q: 2, l: 120, w: 80, h: 100, kg: 150 })
  await page.getByRole('button', { name: 'Shto paketë' }).click()
  await fillLine(page, 1, { q: 3, l: 60, w: 40, h: 40, kg: 12.5 })

  // Desktop shows the result beside the form; smaller screens show it in a bar at the bottom.
  if (page.viewportSize().width >= 1024) {
    await expect(page.getByRole('complementary', { name: 'Rezultati' }).getByTestId('chargeable')).toContainText('kg')
  } else {
    await expect(page.getByTestId('chargeable-mobile')).toContainText('kg')
  }
  await shot(page, 'wizard-packages')
  await page.getByRole('button', { name: 'Vazhdo' }).click()

  // Step 3: goods
  await page.locator('#f-goods-description').fill('Pjesë këmbimi për makineri')
  await page.locator('#f-goods-value').fill('8500')
  await page.getByRole('button', { name: 'Vazhdo' }).click()

  // Step 4: parties
  const sender = { company: 'Shembull Import shpk', contact: 'Arta Shembull', phone: '069 000 0001', email: 'dergues@dergesa.example', street: 'Rruga Shembull 1', city: 'Tiranë', postalCode: '1001', taxNumber: 'L12345678A' }
  const receiver = { company: 'Prova Distribucion', contact: 'Drin Prova', phone: '+383 44 000 001', email: 'marres@dergesa.example', street: 'Rruga Prova 2', city: 'Prishtinë', postalCode: '10000', taxNumber: '811234567' }
  await fillParty(page, 'sender', sender)
  await fillParty(page, 'receiver', receiver)
  await page.getByRole('button', { name: 'Vazhdo' }).click()

  // Step 5: review
  await page.getByText('Të dhënat e mësipërme janë të sakta.').click()
  await page.getByText('Dërgesa nuk përmban mallra të ndaluara.').click()
  await page.getByTestId('request-quote').click()

  // Quote
  await expect(page).toHaveURL(/\/app\/oferta\//)
  await expect(page.getByText('Totali i shërbimit tonë')).toBeVisible()
  await shot(page, 'quote')
  await page.getByRole('button', { name: 'Prano ofertën' }).click()
  await page.getByRole('button', { name: 'Po, prano' }).click()
  const toast = page.getByText(/Dërgesa DRG-\d{4}-\d{6} u krijua/)
  await expect(toast).toBeVisible()
  const number = (await toast.innerText()).match(/DRG-\d{4}-\d{6}/)[0]

  // Track publicly
  await page.goto(`/gjurmo/${number}`)
  await expect(page.getByText(number).first()).toBeVisible()
  await expect(page.getByText('Konfirmuar').first()).toBeVisible()
  await shot(page, 'tracking')
})
