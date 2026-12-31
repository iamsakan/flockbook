// Prebacivanje starih podataka i rezervna kopija.
import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { card, makePhoto, photoFile, photoSizes, readTable, saved } from './helpers'
import { DEMO } from './staro'

const oldSheep = (id, extra) => ({ id, name: '', tagNumber: '', breed: 'Merino', birthDate: '2024-02-10', sex: 'F', color: '', notes: '',
  photo: null, status: 'Aktivna', motherId: null, fatherId: null, weights: [], medicals: [], reminders: [], lambings: [], ...extra })

// Upiše stare podatke prije nego što se aplikacija prvi put pokrene.
async function openWithOldData(page, data) {
  await page.addInitScript(text => {
    if (!localStorage.getItem('flockbook_v2')) localStorage.setItem('flockbook_v2', text)
  }, typeof data === 'string' ? data : JSON.stringify(data))
  await page.goto('/')
}

test('2. stari podaci iz localStorage se prebace bez gubitka', async ({ page }) => {
  await page.goto('about:blank')
  const photo = 'data:image/jpeg;base64,' + (await makePhoto(page, { width: 800, height: 600, big: false })).toString('base64')
  const data = [
    ...DEMO,
    oldSheep('S10001', { name: 'Ruža', tagNumber: '101', photo, matingDate: '2026-08-01',
      weights: [{ date: '2026-01-01', weight: 50.5 }, { date: '2026-02-01', weight: 52 }],
      medicals: [{ date: '2026-01-05', type: 'Vakcina', name: 'Klostridijalna', notes: '', vet: '' }],
      reminders: [{ id: 'r1700000000000', title: 'Kopita', dueDate: '2027-05-01', type: 'Njega kopita', done: false }],
      lambings: [{ id: 'l1700000000000', date: '2026-03-01', ramId: '', ramName: 'Nepoznat', lambCount: 3, lambSex: 'Mixed', notes: 'x' }] }),
    oldSheep('S10002', { tagNumber: '102', motherId: 'S10001' }),
    // Stara aplikacija je mogla dvjema ovcama dati isti ID. Nijedna se ne smije izgubiti.
    oldSheep('S10002', { tagNumber: '103', weights: [{ date: '2026-01-01', weight: 20 }] }),
  ]
  await openWithOldData(page, data)
  await expect(page.getByTestId('ovca')).toHaveCount(3)
  await expect(card(page, 'Ruža')).toContainText('52')
  await expect(page.getByText('Bella')).toHaveCount(0)
  await expect(card(page, 'Ruža').locator('img')).toBeVisible()

  const check = async () => {
    const sheep = await readTable(page, 'sheep')
    expect(sheep.map(s => s.tagNumber).sort()).toEqual(['101', '102', '103'])
    const ruza = sheep.find(s => s.tagNumber === '101')
    expect(ruza.weights.map(w => w.weight)).toEqual([50.5, 52])
    expect([ruza.medicals.length, ruza.reminders.length, ruza.lambings.length]).toEqual([1, 1, 1])
    expect(ruza.lambings[0]).toMatchObject({ lambCount: 3, lambSex: 'Mixed', notes: 'x' })
    expect(ruza.matingDate).toBe('2026-08-01')
    expect(ruza.photo).toBeUndefined()
    for (const s of sheep) for (const list of ['weights', 'medicals', 'reminders', 'lambings']) {
      for (const record of s[list]) expect(record.id).toBeTruthy()
    }
    expect(sheep.find(s => s.tagNumber === '102').motherId).toBe('S10001')
    expect(await photoSizes(page)).toEqual([[800, 600]])
  }
  await check()
  // Stari ključ mora ostati netaknut, a drugo otvaranje ne smije ništa udvostručiti.
  expect(await page.evaluate(() => localStorage.getItem('flockbook_v2'))).toBe(JSON.stringify(data))
  await page.reload()
  await expect(page.getByTestId('ovca')).toHaveCount(3)
  await check()
})

test('demo ovca ostaje ako je povezana s pravom ovcom', async ({ page }) => {
  await openWithOldData(page, [...DEMO, oldSheep('S20001', { tagNumber: '201', fatherId: 'S002' })])
  // Rambo je otac prave ovce, a Bella i Snowy su povezane s Rambom.
  await expect(page.getByTestId('ovca')).toHaveCount(4)
})

test('nova instalacija i nepromijenjen demo počinju praznim stadom', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Stado je prazno')).toBeVisible()
  await page.evaluate(data => localStorage.setItem('flockbook_v2', data), JSON.stringify(DEMO))
  await page.reload()
  await expect(page.getByText('Stado je prazno')).toBeVisible()
})

test('oštećeni stari podaci: poruka, preuzimanje i ništa se ne briše', async ({ page }) => {
  await openWithOldData(page, '[{"id":"S1", ošteće')
  await expect(page.getByText('Podaci se ne mogu učitati')).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Preuzmi stare podatke' }).click()
  expect(readFileSync(await (await download).path(), 'utf8')).toBe('[{"id":"S1", ošteće')
  await page.getByRole('button', { name: 'Nastavi bez starih podataka' }).click()
  await page.getByRole('button', { name: 'Nastavi', exact: true }).click()
  await expect(page.getByText('Stado je prazno')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('flockbook_v2'))).toBe('[{"id":"S1", ošteće')
})

async function openPanel(page, name) {
  await page.getByRole('button', { name: 'Više akcija' }).click()
  await page.getByRole('dialog').getByRole('button', { name }).click()
}

async function makeBackup(page) {
  await openPanel(page, /Napravi rezervnu kopiju/)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Preuzmi na uređaj' }).click()
  return (await download).path()
}

async function deleteEverything(page) {
  await page.goto('/icon.svg')   // stranica bez aplikacije, da baza nije otvorena
  await page.evaluate(() => new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase('flockbook')
    request.onsuccess = resolve
    request.onerror = request.onblocked = () => reject(new Error('baza nije obrisana'))
  }))
  await page.goto('/')
  await expect(page.getByText('Stado je prazno')).toBeVisible()
}

test('4. rezervna kopija: napravi, obriši sve, uvezi, sve je isto', async ({ page }) => {
  await page.goto('about:blank')
  const photo = async color => 'data:image/jpeg;base64,' + (await makePhoto(page, { width: 900, height: 600, big: false, color })).toString('base64')
  await openWithOldData(page, [
    oldSheep('S1', { name: 'Šćepanija', tagNumber: '1/A', photo: await photo('#aa0000'), notes: 'čćžšđ "navodnici"', weights: [{ date: '2026-01-01', weight: 50.5 }] }),
    oldSheep('S2', { tagNumber: '2', motherId: 'S1', photo: await photo('#0000aa'), status: 'Prodana', saleInfo: { buyer: 'Amir', date: '2026-05-05', price: '300' } }),
  ])
  await expect(page.getByTestId('ovca')).toHaveCount(1)
  const before = { sheep: await readTable(page, 'sheep'), photos: await readTable(page, 'photos'), files: await readTable(page, 'photoFiles') }
  expect(before.photos).toHaveLength(2)

  const zip = readFileSync(await makeBackup(page))
  await expect(page.getByText('Još nemate rezervnu kopiju')).toHaveCount(0)
  await page.addInitScript(() => localStorage.setItem('flockbook_v2', '[]'))
  await deleteEverything(page)
  expect(await readTable(page, 'photoFiles')).toHaveLength(0)

  await openPanel(page, /Uvezi rezervnu kopiju/)
  await page.getByTestId('uvoz-fajl').setInputFiles({ name: 'kopija.zip', mimeType: 'application/zip', buffer: zip })
  await expect(page.getByRole('alertdialog')).toContainText('ovaca 2, slika 2')
  await page.getByRole('button', { name: 'Zamijeni' }).click()
  await expect(page.getByRole('status')).toContainText('Uvezeno')
  await page.reload()
  await expect(card(page, 'Šćepanija').locator('img')).toBeVisible()

  expect(await readTable(page, 'sheep')).toEqual(before.sheep)
  const withoutFile = list => list.map(({ fileId, ...rest }) => rest)
  expect(withoutFile(await readTable(page, 'photos'))).toEqual(withoutFile(before.photos))
  const files = await readTable(page, 'photoFiles')
  expect(files.map(f => f.blob.size).sort()).toEqual(before.files.map(f => f.blob.size).sort())
  expect(await photoSizes(page)).toEqual([[900, 600], [900, 600]])
})

test('uvoz starog JSON formata i neispravnih fajlova', async ({ page }) => {
  await page.goto('/')
  const photo = 'data:image/jpeg;base64,' + (await makePhoto(page, { width: 400, height: 300, big: false })).toString('base64')
  const json = JSON.stringify({ version: 2, datum: '2026-10-01', ovce: [oldSheep('S1', { name: 'Zeka', tagNumber: '7', photo })] })
  const input = page.getByTestId('uvoz-fajl')

  await page.getByRole('button', { name: 'Uvezi rezervnu kopiju' }).click()
  await input.setInputFiles({ name: 'flockbook_backup.json', mimeType: 'application/json', buffer: Buffer.from(json) })
  await page.getByRole('button', { name: 'Zamijeni' }).click()
  await expect(card(page, 'Zeka').locator('img')).toBeVisible()
  const before = [await readTable(page, 'sheep'), await readTable(page, 'photoFiles')]

  // Ispravna kopija kojoj je oštećen jedan bajt u sredini (u slici).
  const damaged = readFileSync(await makeBackup(page))
  damaged[Math.floor(damaged.length / 2)] ^= 0xff
  const bad = [
    ['tekst.json', Buffer.from('ovo nije json')], ['drugo.json', Buffer.from('{"nesto":1}')],
    ['prazno.zip', Buffer.alloc(0)], ['pola.zip', damaged.subarray(0, damaged.length / 2)], ['osteceno.zip', damaged],
  ]
  for (const [name, buffer] of bad) {
    await openPanel(page, /Uvezi rezervnu kopiju/)
    await input.setInputFiles({ name, mimeType: 'application/octet-stream', buffer })
    if (name === 'osteceno.zip') await page.getByRole('button', { name: 'Zamijeni' }).click()
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Vaši podaci nisu promijenjeni')
    await page.getByRole('button', { name: 'Zatvori', exact: true }).click()
    expect([await readTable(page, 'sheep'), await readTable(page, 'photoFiles')]).toEqual(before)
  }
})
