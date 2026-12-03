# Project rules

- **2nd edition only.** Content ported from 1st edition via the Conversion Kit counts as 2nd edition and is included. Never add 1st-edition-only content or rules.
- **Bilingual (en + es) everywhere.** Every UI string and every piece of game data (rules, monsters, investigators…) must have both English and Spanish text. Spanish terminology follows the official Edge/Asmodee Spanish edition (Fuerza, Agilidad, Observación, Saber, Influencia, Voluntad…). The canonical EN↔ES terms are in `docs/glossary.md`; use them and mark new unverified terms with ⚠️ there.
- **Branches:** `master` is stable; work on `development` or branches cut from it. PRs target `development`.
- Source PDFs live in `files/` locally and are git-ignored (copyrighted, large). Never commit the PDFs. Official art © Fantasy Flight Games used by the app lives in `src/assets/official/{investigators,monsters,scenarios,features,backgrounds,cards}/` and is committed so the published site shows it; it is generated from the Steam app by `scripts/extract_steam_art.py` + `scripts/convert_steam_art.py`. The raw Steam dump in `src/assets/official/steam/` stays git-ignored. Keep the FFG copyright notice in the app and README. Decorative art in `public/art/pd/` must be public domain/CC0 and listed in its `CREDITS.md`.
- **pnpm only** (`pnpm install`, `pnpm add`, `pnpm exec`/`pnpm dlx`). Never npm/npx, never commit `package-lock.json`.
- Before pushing, run `pnpm lint && pnpm build && pnpm test`. The Playwright smoke tests fail on any console error or uncaught exception, which is how a blank screen shows up.
