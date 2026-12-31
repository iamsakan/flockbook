// Rad bez interneta i nova verzija.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { expect, test, addSheep, card, makePhoto, photoFile, photoSizes } from './helpers'

const offlineReady = page => page.evaluate(async () => {
  const registration = await navigator.serviceWorker.ready
  while (registration.active.state !== 'activated') await new Promise(r => setTimeout(r, 50))
})

test('5. bez interneta: otvori, dodaj ovcu sa slikom, osvježi', async ({ page, context }) => {
  await page.goto('/')
  await offlineReady(page)
  await context.setOffline(true)

  await page.reload()
  await expect(page.getByText('Stado je prazno')).toBeVisible()
  const photo = await makePhoto(page, { width: 2000, height: 1500, big: false })
  await addSheep(page, { tag: '77', photos: [photoFile(photo)] })
  await page.reload()
  await expect(card(page, '#77').locator('img')).toBeVisible()
  expect(await photoSizes(page)).toEqual([[1600, 1200]])
})

// Mali server za folder dist, kojem se usred testa može "objaviti" nova verzija.
async function serveDist() {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/json' }
  const state = { newVersion: false }
  const server = createServer(async (request, response) => {
    const path = request.url === '/' ? '/index.html' : request.url.split('?')[0]
    try {
      let body = await readFile('dist' + path)
      if (path === '/sw.js' && state.newVersion) body = Buffer.concat([body, Buffer.from('\n// nova verzija')])
      response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(body)
    } catch { response.writeHead(404).end() }
  })
  await new Promise(resolve => server.listen(0, 'localhost', resolve))
  return { url: `http://localhost:${server.address().port}/`, publish: () => { state.newVersion = true }, close: () => { server.closeAllConnections(); server.close() } }
}

test('nova verzija se nudi dugmetom, a unos se ne prekida', async ({ page }) => {
  const server = await serveDist()
  await page.goto(server.url)
  await offlineReady(page)
  await page.reload()
  await page.getByRole('button', { name: 'Dodaj ovcu' }).click()
  await page.getByLabel(/^Ime/).fill('Nedovršena')

  server.publish()
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update())
  await expect(page.getByText('Dostupna je nova verzija')).toBeVisible()
  await expect(page.getByLabel(/^Ime/)).toHaveValue('Nedovršena')

  await page.getByRole('button', { name: 'Ažuriraj' }).click()
  await page.getByRole('button', { name: 'Nastavi unos' }).click()
  await expect(page.getByLabel(/^Ime/)).toHaveValue('Nedovršena')

  await page.getByRole('button', { name: 'Ažuriraj' }).click()
  await page.getByRole('button', { name: 'Odbaci' }).click()
  await expect(page.getByText('Stado je prazno')).toBeVisible()
  await expect(page.getByText('Dostupna je nova verzija')).toHaveCount(0)
  server.close()
})
