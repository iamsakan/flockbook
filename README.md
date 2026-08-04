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
