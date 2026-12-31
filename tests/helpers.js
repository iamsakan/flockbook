// Pomoćne funkcije za testove.
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test as base } from '@playwright/test'

export { expect }

// WebKit (Safari) u privatnom režimu ne dozvoljava čuvanje slika u bazi, a Playwright
// inače radi u takvom režimu. Zato iPhone testovi dobiju pravi, privremeni profil na disku.
export const test = base.extend({
  context: async ({ context, browserName, playwright, contextOptions, baseURL }, use, testInfo) => {
    if (browserName !== 'webkit') return use(context)
    const folder = await mkdtemp(join(tmpdir(), 'moje-ovce-test-'))
    const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale, timezoneId } = testInfo.project.use
    const own = await playwright.webkit.launchPersistentContext(folder, {
      ...contextOptions, viewport, userAgent, deviceScaleFactor, isMobile, hasTouch, locale, timezoneId, baseURL, acceptDownloads: true })
    await use(own)
    await own.close()
    await rm(folder, { recursive: true, force: true, maxRetries: 5 }).catch(() => {})
  },
})

// Napravi JPEG kakav daje kamera: 12 megapiksela, sa šumom da fajl bude velik (3+ MB).
export async function makePhoto(page, { color = '#336633', width = 4000, height = 3000, big = true } = {}) {
  const base64 = await page.evaluate(async ({ color, width, height, big }) => {
    const noise = document.createElement('canvas')
    noise.width = width / 2; noise.height = height / 2
    const nctx = noise.getContext('2d')
    const data = nctx.createImageData(noise.width, noise.height)
    for (let i = 0; i < data.data.length; i += 4) {
      const v = Math.random() * 255
      data.data[i] = data.data[i + 1] = data.data[i + 2] = v
      data.data[i + 3] = big ? 90 : 10
    }
    nctx.putImageData(data, 0, 0)
    const canvas = document.createElement('canvas')
    canvas.width = width; canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = color
    ctx.fillRect(0, 0, width, height)
    ctx.drawImage(noise, 0, 0, width, height)
    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', big ? 0.95 : 0.7))
    const reader = new FileReader()
    await new Promise(r => { reader.onload = r; reader.readAsDataURL(blob) })
    return reader.result.split(',')[1]
  }, { color, width, height, big })
  return Buffer.from(base64, 'base64')
}

export const photoFile = (buffer, name = 'slika.jpg') => ({ name, mimeType: 'image/jpeg', buffer })

// Pročita tabelu direktno iz baze, mimo aplikacije.
export const readTable = (page, table) => page.evaluate(table => new Promise((resolve, reject) => {
  const open = indexedDB.open('flockbook')
  open.onerror = () => reject(open.error)
  open.onsuccess = () => {
    const request = open.result.transaction(table).objectStore(table).getAll()
    request.onsuccess = () => {
      open.result.close()
      // Blob se ne može vratiti u test, pa vraćamo njegovu veličinu i tip.
      resolve(request.result.map(row => Object.fromEntries(Object.entries(row).map(([k, v]) =>
        [k, v instanceof Blob ? { size: v.size, type: v.type } : v]))))
    }
    request.onerror = () => reject(request.error)
  }
}), table)

// Dimenzije svih velikih slika u bazi. Slika koja se ne može otvoriti baca grešku.
export const photoSizes = page => page.evaluate(() => new Promise((resolve, reject) => {
  const open = indexedDB.open('flockbook')
  open.onsuccess = () => {
    const request = open.result.transaction('photoFiles').objectStore('photoFiles').getAll()
    request.onsuccess = async () => {
      open.result.close()
      const sizes = []
      try {
        for (const row of request.result) {
          const img = new Image()
          img.src = URL.createObjectURL(row.blob)
          await img.decode()
          sizes.push([img.naturalWidth, img.naturalHeight])
          URL.revokeObjectURL(img.src)
        }
        resolve(sizes)
      } catch (e) { reject(e) }
    }
  }
}))

export const saved = page => expect(page.getByRole('status').filter({ hasText: 'Sačuvano' })).toBeVisible()

export const card = (page, name) => page.getByTestId('ovca').filter({ hasText: name })

// Ubaci EXIF u JPEG: datum snimanja i orijentaciju (6 = telefon je držan uspravno).
export function withExif(jpeg, { date, orientation = 1 }) {
  const text = Buffer.from(date.replaceAll('-', ':') + ' 10:20:30\0', 'latin1')
  const tiff = Buffer.alloc(56 + text.length)
  tiff.write('II', 0); tiff.writeUInt16LE(42, 2); tiff.writeUInt32LE(8, 4)
  const field = (pos, tag, type, count, value) => {
    tiff.writeUInt16LE(tag, pos); tiff.writeUInt16LE(type, pos + 2); tiff.writeUInt32LE(count, pos + 4); tiff.writeUInt32LE(value, pos + 8)
  }
  tiff.writeUInt16LE(2, 8)
  field(10, 0x0112, 3, 1, orientation)
  field(22, 0x8769, 4, 1, 38)
  tiff.writeUInt16LE(1, 38)
  field(40, 0x9003, 2, text.length, 56)
  text.copy(tiff, 56)
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff])
  const head = Buffer.from([0xff, 0xe1, 0, 0])
  head.writeUInt16BE(body.length + 2, 2)
  return Buffer.concat([jpeg.subarray(0, 2), head, body, jpeg.subarray(2)])
}

export async function addSheep(page, { tag = '', name = '', sex, date, photos } = {}) {
  await page.getByRole('button', { name: 'Dodaj ovcu' }).click()
  if (tag) await page.getByLabel(/Broj oznake/).fill(tag)
  if (name) await page.getByLabel(/^Ime/).fill(name)
  if (sex) await page.getByLabel('Spol').selectOption(sex)
  if (date) await page.getByLabel(/Datum rođenja/).fill(date)
  if (photos) {
    await page.getByTestId('slike-galerija').setInputFiles(photos)
    await expect(page.getByRole('group', { name: /Nova slika/ })).toHaveCount(photos.length, { timeout: 30_000 })
  }
  await page.getByRole('button', { name: 'Sačuvaj ovcu' }).click()
  await expect(page.getByRole('button', { name: 'Sačuvaj ovcu' })).toHaveCount(0)
  await historySettled(page)
}

// Zatvaranje prozora vraća historiju browsera za jedan korak (vidi utils/backButton.js).
// To traje nekoliko milisekundi, a osvježavanje tačno u tom trenutku browser bi prekinuo.
export const historySettled = page => expect.poll(() => page.evaluate(() => history.state?.depth || 0)).toBe(0)
