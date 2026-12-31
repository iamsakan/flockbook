// Pomoćne funkcije za testove.
import { expect } from '@playwright/test'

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
