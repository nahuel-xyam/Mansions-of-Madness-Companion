# Mansions of Madness Companion

Unofficial companion app for **Mansions of Madness – Second Edition**: quick rules reference, monsters, investigators and in-game helpers. Available in **English** and **Spanish**.

App complementaria no oficial para **Las Mansiones de la Locura – Segunda Edición**: referencia rápida de reglas, monstruos, investigadores y ayudas durante la partida. Disponible en **inglés** y **español**.

**Web:** https://nahuel-xyam.github.io/Mansions-of-Madness-Companion/ (deployed from `master` by `.github/workflows/pages.yml` / publicada desde `master`)

## Scope / Alcance

- Second edition only, including content ported from the first edition through the official Conversion Kit.
- Solo segunda edición, incluido el contenido de la primera edición portado mediante el Conversion Kit oficial.

## Branches / Ramas

- `master` — stable / estable
- `development` — ongoing work; feature branches start from here / trabajo en curso; las ramas de features salen de acá

## Development / Desarrollo

Package manager: **pnpm**. Stack: Vite + React + TypeScript, i18next (EN/ES), vite-plugin-pwa (offline web app), Capacitor (Android APK).

```bash
pnpm install
pnpm dev             # web dev server (also reachable from your phone on the LAN)
pnpm build           # production web build in dist/ (installable PWA)
pnpm lint
pnpm test            # Playwright smoke tests (ES + EN) using the installed Google Chrome
```

### Android APK

Needs JDK 21 and the Android SDK.

```bash
export JAVA_HOME=~/.local/jdk-21 ANDROID_HOME=~/Android/Sdk
pnpm android:apk     # → android/app/build/outputs/apk/debug/app-debug.apk
```

### Data / Datos

- `src/data/*.json`: rules, monsters, investigators, scenarios, cards, turn guide and expansions, every text in `{ "en", "es" }`.
- `docs/glossary.md`: canonical EN↔ES terminology.
- `scripts/extract_investigators.py`: regenerates `investigators.json` from the source PDF in `files/`.
- `scripts/extract_steam_art.py` + `scripts/convert_steam_art.py`: extract the official art from the Steam app and convert it into the webp files in `src/assets/official/` that the app uses (© Fantasy Flight Games). The raw dump in `src/assets/official/steam/` is git-ignored.
- `scripts/extract_steam_scenarios.py`: regenerates `scenarios.json` from the Steam app's data.
- `scripts/extract_icons.py`: extracts the game's text icons (Success, Investigation, Action and the six attributes) as SVG from the icon font embedded in the rulebook PDFs in `files/`, into `src/assets/official/icons/` (© Fantasy Flight Games). In the data, `{success}`, `{investigation}`, `{action}` or an attribute name in braces after a word draws that icon.
- `scripts/extract_steam_cards.py`: regenerates `cards.json` (official names, product and attack type of items, spells and conditions) from the Steam app's data. Card texts are not in the app; the condition texts in `card-texts.json` are written by hand (unofficial transcription), and the backs of double-sided cards are deliberately left out.
- `public/art/pd/`: public-domain art, credits in `public/art/pd/CREDITS.md`.

---

Mansions of Madness is a trademark of Fantasy Flight Games. This project is not affiliated with or endorsed by Fantasy Flight Games or Asmodee.

## Legal

Unofficial fan-made tool, not affiliated with or endorsed by Fantasy Flight Games or Asmodee. *Mansions of Madness* and all related names, texts and images are © Fantasy Flight Games. The game artwork in `src/assets/official/` is © Fantasy Flight Games and is included only to illustrate the game's content; the official rulebooks are not part of this repository. Decorative art in `public/art/pd/` is public domain (see its `CREDITS.md`).

Herramienta no oficial hecha por fans, sin relación con Fantasy Flight Games ni Asmodee ni respaldada por ellos. *Las Mansiones de la Locura* y todos los nombres, textos e imágenes relacionados son © Fantasy Flight Games. Las ilustraciones del juego en `src/assets/official/` son © Fantasy Flight Games y se incluyen solo para ilustrar el contenido del juego; los reglamentos oficiales no forman parte de este repositorio. El arte decorativo de `public/art/pd/` es de dominio público (ver su `CREDITS.md`).
