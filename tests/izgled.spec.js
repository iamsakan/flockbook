import { expect, historySettled, test } from './helpers.js'

const background = page => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
const barColor = page => page.evaluate(() => document.querySelector('meta[name="theme-color"]').content)

const LIGHT = 'rgb(243, 246, 242)', DARK = 'rgb(17, 23, 20)'

test('svijetli izgled je početni, a izabrani tamni ostaje poslije osvježavanja', async ({ page }) => {
  // Telefon podešen na tamni režim ne smije promijeniti početni izgled.
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.getByText('Stado je prazno')).toBeVisible()
  expect(await background(page)).toBe(LIGHT)
  expect(await barColor(page)).toBe('#f3f6f2')

  await page.getByRole('button', { name: 'Više akcija' }).click()
  await page.getByRole('button', { name: /Postavke/ }).click()
  await expect(page.getByRole('button', { name: /Svijetli/ })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: /Tamni/ }).click()
  await expect(page.getByRole('button', { name: /Tamni/ })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => background(page)).toBe(DARK)
  expect(await barColor(page)).toBe('#111714')

  await page.getByRole('button', { name: 'Zatvori', exact: true }).click()
  await historySettled(page)
  await page.reload()
  await expect(page.getByText('Stado je prazno')).toBeVisible()
  await expect.poll(() => background(page)).toBe(DARK)
})
