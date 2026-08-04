# 🐑 FlockBook

Mobilna aplikacija za evidenciju ovaca — težina, medicinski zapisi, podsjetnici, jagnjenje i porodično stablo.

---

## Pokretanje lokalno (za razvoj)

```bash
npm install
npm run dev
```

Otvori http://localhost:5173 u browseru.

---

## Build za produkciju

```bash
npm run build
```

Generiše `dist/` folder spreman za deploy.

---

## Deploy na Netlify (automatski)

1. Poveži ovaj GitHub repozitorij na [app.netlify.com](https://app.netlify.com)
2. Netlify automatski detektuje Vite projekt
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Svaki `git push` → automatski deploy ✅

---

## Kako raditi promjene

1. Editujte `src/App.jsx`
2. `git add .`
3. `git commit -m "Opis promjene"`
4. `git push`
5. Netlify automatski deploya za ~1 minutu

---

## Struktura projekta

```
flockbook/
├── src/
│   ├── App.jsx      ← sav kod aplikacije (ovdje editujete)
│   └── main.jsx     ← entry point (ne dirajte)
├── index.html       ← HTML template s meta tagovima
├── vite.config.js   ← build konfiguracija
└── package.json     ← dependencies
```
