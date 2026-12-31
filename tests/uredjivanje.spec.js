// Uređivanje i brisanje podataka.
import { addSheep, card, expect, historySettled, makePhoto, photoFile, readTable, saved, test } from './helpers'

const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE') }

const tab = (page, name) => page.getByRole('tab', { name }).click()

test('3. jagnjenje, profili jagnjadi, promjena spola i datuma rođenja', async ({ page }) => {
  await page.goto('/')
  await addSheep(page, { tag: '47' })
  await addSheep(page, { tag: '12', name: 'Vuk', sex: 'M' })
  await card(page, '#47').click()
  await tab(page, /Jagnjenje/)

  // Parenje prije 160 dana: porod kasni.
  await page.getByLabel('Datum posljednjeg parenja').fill(daysAgo(160))
  await page.getByRole('button', { name: 'Sačuvaj datum parenja' }).click()
  await expect(page.getByText(/Kasni 13 dana/)).toBeVisible()

  // Šestero jagnjadi, svako sa svojim spolom.
  await page.getByRole('button', { name: '+ Dodaj' }).click()
  await page.getByLabel('Datum jagnjenja *').fill(daysAgo(10))
  await page.getByLabel(/^Ovan/).selectOption({ label: 'Vuk' })
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Jedno jagnje više' }).click()
  await page.getByRole('group', { name: 'Jagnje 1' }).getByRole('button', { name: 'Žensko' }).click()
  await page.getByRole('group', { name: 'Jagnje 2' }).getByRole('button', { name: 'Muško' }).click()
  await page.getByRole('button', { name: 'Sačuvaj jagnjenje' }).click()
  await saved(page)
  await expect(page.getByText(/Kasni/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Jagnje od #47/ })).toHaveCount(6)

  const flock = await readTable(page, 'sheep')
  const mother = flock.find(s => s.tagNumber === '47'), father = flock.find(s => s.name === 'Vuk')
  const lambs = flock.filter(s => s.motherId === mother.id)
  expect(lambs.map(l => l.sex).sort()).toEqual(['F', 'M', 'N', 'N', 'N', 'N'])
  for (const l of lambs) expect(l).toMatchObject({ fatherId: father.id, birthDate: daysAgo(10), breed: 'Romanovska', tagNumber: '' })

  await expect(page.getByText('6 jagnjadi · Mješovito')).toBeVisible()

  // Promijeni spol i datum rođenja jednog jagnjeta, osvježi i provjeri.
  const id = lambs.find(l => l.sex === 'M').id
  await page.getByRole('button', { name: /Jagnje od #47/ }).nth(1).click()
  await page.getByRole('button', { name: '✏️ Uredi' }).click()
  await page.getByLabel('Spol').selectOption('F')
  await page.getByLabel(/Datum rođenja/).fill(daysAgo(12))
  await page.getByRole('button', { name: 'Sačuvaj izmjene' }).click()
  await saved(page)
  await page.reload()
  await expect(card(page, 'Jagnje od #47')).toHaveCount(6)
  expect((await readTable(page, 'sheep')).find(s => s.id === id)).toMatchObject({ sex: 'F', birthDate: daysAgo(12), motherId: mother.id })

  // Dugme "Nazad" na telefonu vraća korak po korak, a ne izlazi iz aplikacije.
  await card(page, 'Jagnje od #47').first().click()
  await page.getByRole('button', { name: /Ovca #47 →/ }).click()
  await expect(page.getByText('Ovca #47', { exact: true })).toBeVisible()
  await page.goBack()
  await expect(page.getByText('Jagnje od #47', { exact: true })).toBeVisible()
  await page.goBack()
  await expect(page.getByText('8 ovaca u stadu')).toBeVisible()
})

test('upozorenja: isti broj oznake i datum u budućnosti', async ({ page }) => {
  await page.goto('/')
  await addSheep(page, { tag: '5' })
  await page.getByRole('button', { name: 'Dodaj ovcu' }).click()
  await page.getByLabel(/Broj oznake/).fill(' 5 ')
  await expect(page.getByText(/Broj 5 već ima/)).toBeVisible()
  await page.getByLabel(/Datum rođenja/).fill(daysAgo(-3))
  await expect(page.getByText('Datum rođenja je u budućnosti.')).toBeVisible()
  await page.getByRole('button', { name: 'Sačuvaj ovcu' }).click()
  await page.getByRole('button', { name: 'Ispravi' }).click()
  await page.getByLabel(/Broj oznake/).fill('6')
  await page.getByLabel(/Datum rođenja/).fill('')
  await page.getByRole('button', { name: 'Sačuvaj ovcu' }).click()
  await saved(page)
  await expect(page.getByTestId('ovca')).toHaveCount(2)
})

test('zapisi se mogu urediti, obrisati i vratiti', async ({ page }) => {
  await page.goto('/')
  await addSheep(page, { tag: '8', name: 'Mara' })
  await card(page, 'Mara').click()
  const ewe = async () => (await readTable(page, 'sheep'))[0]
  const undo = async () => { await page.getByRole('button', { name: 'Poništi' }).click(); await expect(page.getByText('Vraćeno')).toBeVisible() }
  const confirm = () => page.getByRole('alertdialog').getByRole('button', { name: 'Obriši' }).click()

  await tab(page, /Težina/)
  await page.getByRole('button', { name: '+ Dodaj' }).click()
  await page.getByLabel('Težina (kg)').fill('pedeset')
  await page.getByRole('button', { name: 'Sačuvaj težinu' }).click()
  await expect(page.getByRole('alert')).toContainText('Unesite težinu kao broj')
  await page.getByLabel('Težina (kg)').fill('50,5')
  await page.getByRole('button', { name: 'Sačuvaj težinu' }).click()
  await saved(page)
  await page.getByRole('button', { name: /^Uredi: .*50,5/ }).click()
  await page.getByLabel('Težina (kg)').fill('51')
  await page.getByRole('button', { name: 'Sačuvaj težinu' }).click()
  await expect(page.getByRole('button', { name: /^Obriši: .*51/ })).toBeVisible()
  await page.getByRole('button', { name: /^Obriši: .*51/ }).click()
  await confirm()
  await expect(page.getByText('Nema zapisa težine.')).toBeVisible()
  await undo()
  expect((await ewe()).weights.map(w => w.weight)).toEqual([51])

  await tab(page, /Medicinski/)
  await page.getByRole('button', { name: '+ Dodaj' }).click()
  await page.getByLabel(/Lijek/).fill('Ivermektin')
  // Nesačuvan unos: promjena kartice prvo pita.
  await tab(page, /Pregled/)
  await page.getByRole('button', { name: 'Nastavi unos' }).click()
  await expect(page.getByLabel(/Lijek/)).toHaveValue('Ivermektin')
  await page.getByRole('button', { name: 'Sačuvaj zapis' }).click()
  await saved(page)
  await page.getByRole('button', { name: 'Uredi: Ivermektin' }).click()
  await page.getByLabel('Napomena').fill('druga doza')
  await page.getByRole('button', { name: 'Sačuvaj zapis' }).click()
  await expect(page.getByText('druga doza')).toBeVisible()

  await tab(page, /Alarmi/)
  await page.getByRole('button', { name: '+ Dodaj' }).click()
  await page.getByLabel(/Naslov/).fill('Kopita')
  await page.getByRole('button', { name: 'Sačuvaj podsjetnik' }).click()
  await saved(page)
  await page.getByRole('button', { name: 'Obriši: Kopita' }).click()
  await confirm()
  await undo()
  await page.getByRole('checkbox', { name: 'Završeno: Kopita' }).click()
  await expect(page.getByRole('checkbox', { name: 'Završeno: Kopita' })).toBeChecked()

  // Prodaja: prozor se mora vidjeti odmah na profilu.
  await page.getByRole('button', { name: 'Prodana' }).click()
  await page.getByLabel('Kupac').fill('Amir')
  await page.getByLabel(/Cijena/).fill('350,5')
  await page.getByRole('button', { name: /označi kao prodanu/ }).first().click()
  await saved(page)
  expect(await ewe()).toMatchObject({ status: 'Prodana', saleInfo: { buyer: 'Amir', price: 350.5 } })
  await tab(page, /Pregled/)
  await page.getByRole('button', { name: /Uredi podatke o prodaji/ }).click()
  await page.getByRole('button', { name: /Obriši podatke o prodaji/ }).click()
  await confirm()
  await undo()
  expect((await ewe()).saleInfo.buyer).toBe('Amir')

  // Brisanje cijele ovce i vraćanje.
  await page.getByRole('button', { name: /Obriši ovcu/ }).click()
  await confirm()
  await expect(page.getByText('Stado je prazno')).toBeVisible()
  await undo()
  await page.getByRole('button', { name: 'Sve', exact: true }).click()
  await expect(card(page, 'Mara')).toBeVisible()
  expect((await ewe()).weights).toHaveLength(1)
})

test('obrisana ovca se kasnije stvarno ukloni zajedno sa slikama', async ({ page }) => {
  await page.goto('/')
  const photo = photoFile(await makePhoto(page, { width: 400, height: 300, big: false }))
  await addSheep(page, { tag: '1', photos: [photo] })
  await addSheep(page, { tag: '2', photos: [photo] })
  // Ovca #2 je kćerka ovce #1.
  await card(page, '#2').getByText('Ovca #2').click()
  await page.getByRole('button', { name: 'Uredi: Majka' }).click()
  await page.getByRole('dialog').getByRole('button', { name: /Ovca #1/ }).click()
  await saved(page)
  await page.getByRole('button', { name: /Ovca #1 →/ }).click()
  await page.getByRole('button', { name: /Obriši ovcu/ }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Obriši' }).click()
  await expect(page.getByTestId('ovca')).toHaveCount(1)
  expect(await readTable(page, 'photoFiles')).toHaveLength(2)   // još se može poništiti

  await page.clock.setFixedTime(Date.now() + 2 * 60 * 1000)
  await historySettled(page)
  await page.reload()
  await expect(page.getByTestId('ovca')).toHaveCount(1)
  const sheep = await readTable(page, 'sheep')
  expect(sheep).toHaveLength(1)
  expect(sheep[0]).toMatchObject({ tagNumber: '2', motherId: null })
  expect(await readTable(page, 'photos')).toHaveLength(1)
  expect(await readTable(page, 'photoFiles')).toHaveLength(1)
})
