# Project rules

- **2nd edition only.** Content ported from 1st edition via the Conversion Kit counts as 2nd edition and is included. Never add 1st-edition-only content or rules.
- **Bilingual (en + es) everywhere.** Every UI string and every piece of game data (rules, monsters, investigators…) must have both English and Spanish text. Spanish terminology follows the official Edge/Asmodee Spanish edition (Fuerza, Agilidad, Observación, Saber, Influencia, Voluntad…). The canonical EN↔ES terms are in `docs/glossary.md`; use them and mark new unverified terms with ⚠️ there.
- **Branches:** `master` is stable; work on `development` or branches cut from it. PRs target `development`.
- Source PDFs live in `files/` locally and are git-ignored (copyrighted, large). Official art cropped from them goes to `src/assets/official/` (git-ignored, personal use only; the app must keep working when it is missing). Never commit the PDFs or official artwork. Decorative art in `public/art/pd/` must be public domain/CC0 and listed in its `CREDITS.md`.
- **pnpm only** (`pnpm install`, `pnpm add`, `pnpm exec`/`pnpm dlx`). Never npm/npx, never commit `package-lock.json`.
- Before pushing, run `pnpm lint && pnpm build && pnpm test`. The Playwright smoke tests fail on any console error or uncaught exception, which is how a blank screen shows up.
