# 🐑 Moje ovce

Aplikacija za evidenciju ovaca na telefonu: profili, slike, težine, medicinski zapisi, podsjetnici, jagnjenja i porijeklo. Radi bez interneta. Svi podaci su samo u telefonu, nema servera ni prijave.

(Projekat i baza se interno zovu `flockbook`. Te nazive ne mijenjati, jer se po njima pronalaze postojeći podaci.)

## Važno prije korištenja

- **Podaci su vezani za adresu i za browser.** Ako se aplikacija otvori na drugoj adresi ili u drugom browseru, stado će biti prazno. Prenos ide preko rezervne kopije.
- **iPhone:** ikona na početnom ekranu ima svoju memoriju, odvojenu od Safarija. Prvo dodajte ikonu, pa onda unosite podatke. Safari može obrisati podatke stranice koja nije na početnom ekranu ako se 7 dana ne koristi.
- **Privatni prozor (inkognito) nije za rad.** Slike se u njemu možda ne mogu sačuvati, a podaci nestaju kad se zatvori.
- **Pravite rezervnu kopiju** (⋯ → Napravi rezervnu kopiju) i čuvajte je izvan telefona. Aplikacija podsjeća kad je zadnja starija od 7 dana.

### Prelazak sa stare verzije (FlockBook)

Ako je nova verzija na **istoj adresi**, podaci se prebace sami pri prvom otvaranju. Stari zapis (`flockbook_v2`) se ne briše.

Ako je na **drugoj adresi**: u staroj aplikaciji ⋯ → „Sačuvaj backup“, pa u novoj ⋯ → „Uvezi rezervnu kopiju“ i izaberite taj JSON fajl.

## Pokretanje

```bash
npm install
npm run dev        # razvoj, http://localhost:5173
npm run build      # pravi folder dist/
npm run preview    # pokreće ono što je u dist/, uključujući rad bez interneta
```

Sadržaj foldera `dist/` se može postaviti na bilo koji server za statične stranice. Adresa mora biti `https://`, inače ne rade instalacija na početni ekran i rad bez interneta.

## Testovi

```bash
npx playwright install chromium webkit   # samo prvi put
npm test                                 # svi testovi, Android i iPhone (nekoliko minuta)
npm test -- --project=android            # samo Android
npm test -- podaci                       # samo tests/podaci.spec.js
```

`npm test` sam napravi build. Ako je `npm run preview -- --port 4173` već pokrenut, koristi njega, pa prije toga treba ručno pokrenuti `npm run build`.

## Struktura

```
src/
├── main.jsx          pokretanje
├── App.jsx           koji se ekran i prozor prikazuje
├── AppContext.jsx    podaci, save() i poruke za sve ekrane (useApp)
├── index.css         sve boje: svijetli i tamni izgled
├── data/             SVE o čuvanju podataka
│   ├── store.js      jedini ulaz: ekrani zovu samo ove funkcije
│   ├── db.js         tabele u bazi (IndexedDB, biblioteka Dexie)
│   ├── normalize.js  isti oblik ovce iz svakog izvora
│   ├── migration.js  prebacivanje iz starog localStorage
│   ├── oldFormat.js  čitanje starog oblika podataka
│   ├── demo.js       prepoznavanje starih demo ovaca
│   └── backup.js     ZIP kopija i uvoz
├── screens/          lista, profil (tabs/ su kartice), forma ovce, poređenje slika
├── panels/           prozori koji se otvaraju s dna ekrana
├── components/       dijelovi koji se ponavljaju (polja, slike, poruke...)
└── utils/            datumi, množina, obrada slika, EXIF, dugme „Nazad“...
tests/                Playwright testovi
```

### Kako se podaci čuvaju

| Tabela | Sadržaj |
|---|---|
| `sheep` | ovca zajedno s vaganjima, tretmanima, podsjetnicima i jagnjenjima |
| `photos` | podaci o slici (datum, pogled, bilješka) i mala sličica |
| `photoFiles` | velika slika (do 1600 px); učitava se tek kad se otvori |
| `meta` | datum zadnje kopije, izabrani izgled, podaci o migraciji |

Pravila kojih se treba držati pri izmjenama:

1. Ekran nikad ne pristupa bazi direktno, nego preko `store.js`. Kad se bude dodavala sinhronizacija s cloudom, mijenja se samo `data/`.
2. Svaki upis ide kroz `save()` iz `useApp()`. Ona prikaže „Sačuvano“ tek poslije uspješnog upisa i vraća `true` ili `false`. Forma se zatvara samo na `true`.
3. Brisanje ovce i slike prvo upisuje samo oznaku `deletedAt`, da bi „Poništi“ radilo. Konačno se briše kasnije (`purgeDeleted`).
4. Datumi su tekst `GGGG-MM-DD` po lokalnom vremenu. Današnji datum daje `today()`; ne koristiti `toISOString()`.
5. Kad se mijenja oblik baze, u `db.js` se dodaje `db.version(2)`, a verzija 1 ostaje.

### Izgled

Početni izgled je svijetli. Tamni se bira u ⋯ → Postavke i važi samo na tom telefonu. Boje su promjenljive u `src/index.css` (npr. `--green`), a komponente ih koriste kao `var(--green)`. Nova boja se dodaje u oba spiska. Ako se mijenja `--bg`, istu boju treba upisati i u `src/utils/theme.js`, `index.html` i `vite.config.js`.

### Rezervna kopija

ZIP sadrži `podaci.json`, folder `slike/` (npr. `47_2026-03-12_....jpg`) i `slicice/`. Slike se mogu otvoriti i bez aplikacije. Uvoz zamjenjuje sve podatke, a prije toga provjeri cijeli fajl. Podržan je i stari JSON oblik `{version: 2, ovce: [...]}`.
