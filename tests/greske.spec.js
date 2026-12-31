// Neuspješan upis: korisnik mora vidjeti poruku i ne smije izgubiti unos.
import { expect, test } from '@playwright/test'
import { card, readTable, saved } from './helpers'

// Od ovog trenutka svaki upis u bazu ne uspijeva, kao kad je memorija telefona puna.
const breakWrites = page => page.evaluate(() => {
  window.originalWrites = [IDBObjectStore.prototype.add, IDBObjectStore.prototype.put]
  IDBObjectStore.prototype.add = IDBObjectStore.prototype.put = () => {
    throw new DOMException('puna memorija', 'QuotaExceededError')
  }
})
const repairWrites = page => page.evaluate(() => {
  [IDBObjectStore.prototype.add, IDBObjectStore.prototype.put] = window.originalWrites
})

test('6. neuspješan upis: poruka se vidi, a unos ostaje u formi', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Dodaj ovcu' }).click()
  await page.getByLabel(/Broj oznake/).fill('55')
  await page.getByLabel(/^Ime/).fill('Zlatka')
  await breakWrites(page)
  await page.getByRole('button', { name: 'Sačuvaj ovcu' }).click()

  await expect(page.getByRole('alert')).toContainText('Nije sačuvano! Memorija telefona je puna')
  await expect(page.getByText('Sačuvano', { exact: true })).toHaveCount(0)
  await expect(page.getByLabel(/Broj oznake/)).toHaveValue('55')
  await expect(page.getByLabel(/^Ime/)).toHaveValue('Zlatka')
  expect(await readTable(page, 'sheep')).toHaveLength(0)

  // Kad se problem riješi, isti unos se može sačuvati bez ponovnog kucanja.
  await repairWrites(page)
  await page.getByRole('button', { name: 'Sačuvaj ovcu' }).click()
  await saved(page)
  await card(page, 'Zlatka').click()

  // Isto važi za zapise na profilu.
  await page.getByRole('tab', { name: /Težina/ }).click()
  await page.getByRole('button', { name: '+ Dodaj' }).click()
  await page.getByLabel('Težina (kg)').fill('48,5')
  await breakWrites(page)
  await page.getByRole('button', { name: 'Sačuvaj težinu' }).click()
  await expect(page.getByRole('alert')).toContainText('Nije sačuvano!')
  await expect(page.getByLabel('Težina (kg)')).toHaveValue('48,5')
  await repairWrites(page)
  await page.getByRole('button', { name: 'Sačuvaj težinu' }).click()
  await saved(page)
  expect((await readTable(page, 'sheep'))[0].weights[0].weight).toBe(48.5)
})
