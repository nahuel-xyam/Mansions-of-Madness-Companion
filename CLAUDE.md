# Project rules

- **2nd edition only.** Content ported from 1st edition via the Conversion Kit counts as 2nd edition and is included. Never add 1st-edition-only content or rules.
- **Bilingual (en + es) everywhere.** Every UI string and every piece of game data (rules, monsters, investigators…) must have both English and Spanish text. Spanish terminology follows the official Edge/Asmodee Spanish edition (Fuerza, Agilidad, Observación, Saber, Influencia, Voluntad…). The canonical EN↔ES terms are in `docs/glossary.md`; use them and mark new unverified terms with ⚠️ there.
- **Branches:** `master` is stable; work on `development` or branches cut from it. PRs target `development`.
- Source PDFs live in `files/` locally and are git-ignored (copyrighted, large). Don't commit them or official artwork.
