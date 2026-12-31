// Slike: velika količina, EXIF, galerija, pregled i poređenje.
import { statSync, writeFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { addSheep, card, makePhoto, photoFile, photoSizes, readTable, saved, withExif } from './helpers'

test('1. trideset ovaca s po tri velike slike ostaje poslije osvježavanja', async ({ page }, testInfo) => {
  test.setTimeout(240_000)
  await page.goto('/')
  const files = []
  for (const color of ['#223322', '#333322', '#332222']) {
    const path = testInfo.outputPath(`slika-${files.length}.jpg`)
    writeFileSync(path, await makePhoto(page, { color }))
    expect(statSync(path).size).toBeGreaterThan(3 * 1024 * 1024)
    files.push(path)
  }
  for (let i = 1; i <= 30; i++) await addSheep(page, { tag: String(100 + i), photos: files })

  await page.reload()
  await expect(page.getByTestId('ovca')).toHaveCount(30)
  await expect(page.getByTestId('ovca').locator('img')).toHaveCount(30)
  const [sheep, photos] = [await readTable(page, 'sheep'), await readTable(page, 'photos')]
  expect(new Set(sheep.map(s => s.id)).size).toBe(30)
  for (const s of sheep) expect(photos.filter(p => p.sheepId === s.id)).toHaveLength(3)
  // Svaka od 90 slika se može otvoriti i smanjena je na 1600 px.
  const sizes = await photoSizes(page)
  expect(sizes).toHaveLength(90)
  for (const size of sizes) expect(size).toEqual([1600, 1200])
})

test('galerija: EXIF, orijentacija, isti fajl dvaput, izmjena, glavna slika', async ({ page }) => {
  await page.goto('/')
  const plain = await makePhoto(page, { width: 800, height: 600, big: false })
  const upright = withExif(plain, { date: '2026-03-15', orientation: 6 })
  await addSheep(page, { tag: '47', date: '2026-01-01' })
  await card(page, '#47').click()
  await page.getByRole('tab', { name: /Slike/ }).click()
  const input = page.getByTestId('slike-galerija')

  // Isti fajl dvaput zaredom i jedan koji se ne može pročitati.
  await input.setInputFiles(photoFile(upright, 'a.jpg'))
  await expect(page.getByLabel('Datum slike')).toHaveValue('2026-03-15')
  await input.setInputFiles(photoFile(upright, 'a.jpg'))
  await expect(page.getByRole('group', { name: /Nova slika/ })).toHaveCount(2)
  await input.setInputFiles([photoFile(plain, 'b.jpg'), { name: 'IMG_1.HEIC', mimeType: 'image/heic', buffer: Buffer.from('nije slika') }])
  await expect(page.getByRole('alert')).toContainText('IMG_1.HEIC')
  await expect(page.getByRole('alert')).toContainText('HEIC')
  const today = new Date().toLocaleDateString('sv-SE')
  await expect(page.getByRole('group', { name: 'Nova slika 3' }).getByLabel('Datum slike')).toHaveValue(today)
  await page.getByRole('group', { name: 'Nova slika 1' }).getByLabel('Pogled').selectOption('Glava')
  await page.getByRole('button', { name: 'Sačuvaj slike (3)' }).click()
  await saved(page)
  await expect(page.getByTestId('slika')).toHaveCount(3)
  expect((await photoSizes(page)).sort()).toEqual([[600, 800], [600, 800], [800, 600]])
  await expect(page.getByText('15. mar. 2026.')).toBeVisible()
  await expect(page.getByText('starost 2 mj')).toBeVisible()

  await page.getByRole('button', { name: 'Glava (1)' }).click()
  await expect(page.getByTestId('slika')).toHaveCount(1)
  await page.getByRole('button', { name: 'Sve (3)' }).click()

  // Pregled: listanje prstom, zumiranje, glavna slika, izmjena i brisanje.
  await page.getByTestId('slika').first().click()
  const zoom = page.locator('[data-zoom]')
  await expect(page.getByTestId('redni-broj')).toHaveText('1 / 3')
  const box = await zoom.boundingBox()
  const y = box.y + box.height / 2
  await page.mouse.move(box.x + 300, y)
  await page.mouse.down()
  await page.mouse.move(box.x + 60, y, { steps: 5 })
  await page.mouse.up()
  await expect(page.getByTestId('redni-broj')).toHaveText('2 / 3')
  await page.mouse.dblclick(box.x + 200, y)
  await expect(zoom).toHaveAttribute('data-zoom', '2.5')
  await page.mouse.dblclick(box.x + 200, y)
  await expect(zoom).toHaveAttribute('data-zoom', '1.0')

  await page.getByRole('button', { name: 'Postavi kao glavnu' }).click()
  await expect(page.getByRole('button', { name: 'Glavna slika' })).toBeVisible()
  await page.getByRole('button', { name: '✏️ Uredi' }).last().click()
  await page.getByLabel('Pogled', { exact: true }).selectOption('Detalj')
  await page.getByLabel('Bilješka uz sliku').fill('bijela tačka na uhu')
  await page.getByRole('button', { name: 'Sačuvaj', exact: true }).click()
  await expect(page.getByText('📝 bijela tačka na uhu')).toBeVisible()
  const main = (await readTable(page, 'sheep'))[0].mainPhotoId
  expect((await readTable(page, 'photos')).find(p => p.id === main)).toMatchObject({ view: 'Detalj', note: 'bijela tačka na uhu' })

  await page.getByRole('button', { name: '🗑️ Obriši' }).last().click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Obriši' }).click()
  await expect(page.getByTestId('redni-broj')).toHaveText('2 / 2')
  await page.getByRole('button', { name: 'Poništi' }).click()
  await expect(page.getByTestId('redni-broj')).toContainText('/ 3')
  await page.goBack()
  await expect(page.getByTestId('slika')).toHaveCount(3)
})

test('zumiranje s dva prsta', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'dodir s dva prsta se može poslati samo Chromiumu')
  await page.goto('/')
  const photo = await makePhoto(page, { width: 800, height: 600, big: false })
  await addSheep(page, { tag: '1', photos: [photoFile(photo)] })
  await card(page, '#1').locator('img').click()
  const cdp = await page.context().newCDPSession(page)
  const touch = (type, gap) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: gap ? [{ x: 200 - gap, y: 400, id: 1 }, { x: 200 + gap, y: 400, id: 2 }] : [] })
  await touch('touchStart', 30)
  for (const gap of [45, 60, 90]) await touch('touchMove', gap)
  await touch('touchEnd')
  await expect(page.locator('[data-zoom]')).toHaveAttribute('data-zoom', '3.0')
})

test('poređenje: ista ovca kroz vrijeme i dvije ovce iz istog pogleda', async ({ page }) => {
  await page.goto('/')
  const photo = await makePhoto(page, { width: 800, height: 600, big: false })
  const taken = date => photoFile(withExif(photo, { date }), date + '.jpg')
  await addSheep(page, { tag: '1', date: '2026-01-01', photos: [taken('2026-02-01'), taken('2026-05-01')] })
  await addSheep(page, { tag: '2', photos: [taken('2026-04-01')] })
  await card(page, '#1').click()
  await page.getByRole('tab', { name: /Slike/ }).click()
  await page.getByRole('button', { name: /Uporedi/ }).click()
  const left = page.getByRole('group', { name: 'Lijeva slika' }), right = page.getByRole('group', { name: 'Desna slika' })
  await expect(left).toContainText('1. feb. 2026.')
  await expect(left).toContainText('1 mj')
  await expect(right).toContainText('1. maj 2026.')

  await right.getByRole('button', { name: /Promijeni ovcu/ }).click()
  await page.getByRole('button', { name: /Ovca #2/ }).click()
  await expect(right).toContainText('1. apr. 2026.')
  await expect(left).toContainText('1. maj 2026.')
  await page.getByRole('dialog').getByRole('button', { name: /^Glava/ }).click()
  await expect(page.getByText('Nema slika iz ovog pogleda.')).toHaveCount(2)
})
