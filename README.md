# Moshly Time

A fullscreen clock web app with **5 modes** and **7 swappable skins**.

- **NOW** — current time `hh:mm:ss`
- **TIMER** — countdown from a duration `HH:mm:ss`
- **CHRONO** — stopwatch `HH:mm:ss` with 0–3 decimal places of a second (Settings → Chrono decimals; default 2)
- **COUNTDOWN TO TIME** — counts down to the next occurrence of a wall-clock time `dd:hh:mm:ss`
- **NYE** — countdown to next January 1st, with a customisable "last seconds" fullscreen overlay (10–60 s)

**Skins:** Legacy Purple · Neo Brut · Paper · Coder · 8Bit · Solari (split-flap inspired) · Segment (seven-segment display, red on black, unlit segments faintly visible)

Legacy Purple, Neo Brut and Paper match the skins of the same name in Moshly-Run (Paper: white, Arial, solid colours only, no gradients or shadows); Neo Brut uses the official `moshly-design-tokens` neo-brut (light) palette, as on Moshly-Site.

Digits auto-scale to fill the viewport. In landscape, the UI auto-hides after a couple of seconds — tap to bring it back. No backend, no auth, no telemetry. State persists in `localStorage`.

---

## Stack

- React 19 + Create React App (via [`craco`](https://github.com/dilanx/craco) for the `@/` alias)
- `lucide-react` for icons
- Plain CSS variables for skinning

No backend is needed for the clock.

---

## Run locally

```bash
cd frontend
yarn install         # or npm install
yarn start           # http://localhost:3000
```

Build for production:

```bash
yarn build           # outputs ./build
```

Host the `build/` directory on any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, Nginx, …).

### Moshly deploy (time.moshly.io)

Moshly Time is listed as a **free app** in the Moshly dashboard (`moshly-apps.js` in Moshly-Site points to `https://time.moshly.io`). Deploy it as its own Cloudflare Pages project:

| Setting | Value |
|---------|-------|
| Repository | `emptytown/moshly-time`, branch `main` |
| Root directory | `frontend` |
| Build command | `yarn build` |
| Output directory | `build` |
| Custom domain | `time.moshly.io` |

It is a static page, but a Moshly account is needed to use it: `frontend/src/index.js` starts the app only after `MoshlyGate` (`src/lib/moshlyGate.js`, copied from `emptytown/moshly-modules`, do not edit the copy). It redeems the one-time `?token=` from moshly.io, refuses a token issued for another app and keeps the user for 7 days; signed out, it goes to `https://moshly.io/app?app=time`. On `localhost` it runs without an account. Optional: `REACT_APP_MOSHLY_HUB_URL` (default `https://moshly.io`).

---

## Project layout (only what matters)

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── App.js                       main shell + state
│   ├── index.js                     entry
│   ├── index.css                    skins (CSS variables) + layout + animations
│   ├── components/
│   │   └── FitText.jsx              auto-resizing big text
│   └── hooks/
│       └── useClockModes.js         useNow / useTimer / useChrono /
│                                    useCountdownToTime / useNYE / playBeep
├── package.json
├── craco.config.js
└── jsconfig.json
```

### Language

English, Portuguese or Spanish, chosen in Moshly (`moshly_lang` cookie, read through `@emptytown/moshly-lang`, vendored in `frontend/vendor/` from `emptytown/moshly-modules`). Time has no picker of its own. Write every text in English inside `t("…")` (`frontend/src/lib/lang.js`) and its Portuguese and Spanish in `frontend/src/lib/pt.js` and `es.js` under the same English; `yarn check:lang` fails when one is missing.

### Adding a new skin

1. Open `src/index.css`.
2. Add a new block `[data-skin="myskin"] { … }` with the CSS variables (see the existing ones for the full list).
3. In `src/App.js`, add an entry to the `SKINS` array with a small preview object.

The skin becomes selectable from the settings sheet.

---

## License

MIT — do whatever you want with it.
