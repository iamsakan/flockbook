// Današnji datum po lokalnom vremenu, podsjetnik na kopiju i dijeljenje kopije.
import { addSheep, card, expect, test } from './helpers'

const openBackup = async page => {
  await page.getByRole('button', { name: 'Više akcija' }).click()
  await page.getByRole('dialog').getByRole('button', { name: /Napravi rezervnu kopiju/ }).click()
}

test('današnji datum je lokalni i mijenja se iza ponoći', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-06-15T00:30:00+02:00'))   // po UTC je još 14. juni
  await page.goto('/')
  await addSheep(page, { tag: '1' })
  await card(page, '#1').click()
  await page.getByRole('tab', { name: /Težina/ }).click()
  await page.getByRole('button', { name: '+ Dodaj' }).click()
  await expect(page.getByLabel('Datum')).toHaveValue('2026-06-15')
  await page.getByRole('button', { name: 'Odustani' }).click()
  // Aplikacija ostaje otvorena preko ponoći.
  await page.clock.setFixedTime(new Date('2026-06-16T00:10:00+02:00'))
  await page.getByRole('button', { name: '+ Dodaj' }).click()
  await expect(page.getByLabel('Datum')).toHaveValue('2026-06-16')
})

test('podsjetnik na kopiju se vraća poslije 7 dana, dijeljenje ima rezervni put', async ({ page }) => {
  await page.addInitScript(() => {
    window.shared = []
    window.shareError = null
    navigator.canShare = () => true
    navigator.share = async data => {
      if (window.shareError) throw new DOMException('odbijeno', window.shareError)
      window.shared.push(data.files[0].name)
    }
  })
  await page.clock.setFixedTime(new Date('2026-06-01T12:00:00+02:00'))
  await page.goto('/')
  await addSheep(page, { tag: '1' })
  const banner = page.getByRole('button', { name: /rezervn/i })
  await expect(banner).toContainText('Još nemate rezervnu kopiju')

  // Korisnik odustane od dijeljenja: kopija se ne računa kao napravljena.
  await openBackup(page)
  await page.evaluate(() => { window.shareError = 'AbortError' })
  await page.getByRole('button', { name: 'Podijeli' }).click()
  await expect(page.getByRole('button', { name: 'Podijeli' })).toBeVisible()
  await page.evaluate(() => { window.shareError = null })
  await page.getByRole('button', { name: 'Podijeli' }).click()
  await expect(page.getByText('Rezervna kopija je podijeljena.')).toBeVisible()
  expect(await page.evaluate(() => window.shared)).toEqual(['moje-ovce_rezervna-kopija_2026-06-01.zip'])
  await expect(banner).toHaveCount(0)

  await page.clock.setFixedTime(new Date('2026-06-08T12:00:00+02:00'))
  await page.reload()
  await expect(page.getByTestId('ovca')).toBeVisible()
  await expect(banner).toHaveCount(0)
  await page.clock.setFixedTime(new Date('2026-06-09T12:00:00+02:00'))
  await page.reload()
  await expect(banner).toContainText('Zadnja rezervna kopija: 1. jun 2026.')

  // Telefon ne dozvoljava dijeljenje ZIP-a: fajl se preuzima.
  await openBackup(page)
  await page.evaluate(() => { window.shareError = 'NotAllowedError' })
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Podijeli' }).click()
  expect((await download).suggestedFilename()).toBe('moje-ovce_rezervna-kopija_2026-06-09.zip')
  await expect(banner).toHaveCount(0)
})
