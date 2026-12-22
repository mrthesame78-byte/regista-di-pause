# Regista di pause

App web in italiano per dirigere una pausa breve: scegli durata e stato d’animo, ascolta un paesaggio sonoro sintetizzato nel browser e segui una regia a fasi (respiro, micro-rilascio, ancoraggio).

## Avvio

```bash
npm install
npm run dev
```

Build statica (funziona anche su GitHub Pages grazie a `base: './'`):

```bash
npm run build
npm run preview
```

Il workflow `.github/workflows/deploy-pages.yml` pubblica `dist/` su GitHub Pages a ogni push su `main`.

Cronologia e preferiti restano in `localStorage`. L’audio è generato con la Web Audio API, senza file MP3.
