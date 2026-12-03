"""Generate src/data/scenarios.json from the Steam app's own data.

Reads each scenario's definition (difficulty, duration, product, cover) from
sharedassets0.assets and its official EN/ES title and blurb from the
localization bundle. Two digital DLC scenarios were never translated to
Spanish in the app; their Spanish text below is ours (esVerified: false).

Usage:
  python3 -m venv /tmp/upy && /tmp/upy/bin/pip install UnityPy TypeTreeGeneratorAPI
  /tmp/upy/bin/python -I scripts/extract_steam_scenarios.py [path/to/Mansions of Madness]
"""
import csv
import io
import json
import re
import sys
from pathlib import Path

import UnityPy
from UnityPy.helpers.TypeTreeGenerator import TypeTreeGenerator

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "scenarios.json"
DEFAULT_GAME = Path.home() / ".local/share/Steam/steamapps/common/Mansions of Madness"
UNITY_VERSION = "2022.3.62f2"

PRODUCTS = {"MAD20": "core", "MAD21": "rn", "MAD22": "sm", "MAD23": "btt", "MAD25": "soa", "MAD26": "sot", "MAD27": "hj", "MAD28": "pots"}

# Not translated in the app (its Spanish language support flag is off for these).
ES_OVERRIDES = {
    "SCENARIO_DARK_REFLECTIONS_DLC": (
        "Reflejos oscuros",
        "La aspirante a novelista Ada Miller insistía en que algo no iba bien en la casa de campo que había heredado de su tía abuela. "
        "Su editor creía que todo era fruto de su imaginación de escritora, hasta que Ada no entregó a tiempo su manuscrito… ni tomó el tren "
        "de vuelta a Arkham que juró que tomaría. Ahora debéis descubrir qué hizo desaparecer a Ada y qué temía en su aislada mansión de campo.",
    ),
    "SCENARIO_OUT_OF_TIME_DLC": (
        "Destinos alterados",
        "¡Lady Helena, la mujer que os contrató, es arrastrada ante vuestros ojos a través de un portal policromático! Con el portal "
        "cerrándose y apenas unos instantes para actuar, debéis decidir quién la seguirá hacia lo desconocido. ¿Seréis capaces de "
        "colaborar incluso estando separados?",
    ),
}


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def localization(bundle: Path, lang: str) -> dict[str, str]:
    env = UnityPy.load(str(bundle))
    for obj in env.objects:
        if obj.type.name == "TextAsset" and obj.peek_name() == f"Localization_{lang}":
            script = obj.read().m_Script
            text = script if isinstance(script, str) else script.decode("utf-8")
            return {row[0]: row[1] for row in csv.reader(io.StringIO(text.lstrip("﻿"))) if len(row) >= 2}
    raise SystemExit(f"Localization_{lang} not found in {bundle}")


def paragraphs(text: str) -> list[str]:
    return [p.strip() for p in text.replace("\\n", "\n").split("\n\n") if p.strip()]


def main() -> None:
    game = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_GAME
    data = game / "Mansions of Madness_Data"
    loc_bundle = data / "StreamingAssets/AssetBundles/2.1.6/Windows/localization/main"
    en, es = localization(loc_bundle, "en"), localization(loc_bundle, "es")

    env = UnityPy.load(str(data / "sharedassets0.assets"))
    generator = TypeTreeGenerator(UNITY_VERSION)
    generator.load_local_game(str(game))
    env.typetree_generator = generator

    scenarios = []
    for obj in env.objects:
        if obj.type.name != "MonoBehaviour" or b"SCENARIO_" not in obj.get_raw_data():
            continue
        try:
            t = obj.read_typetree()
        except EOFError:  # other script types the generated typetree can't parse; never scenarios
            continue
        if "DifficultyLevel" not in t:
            continue
        key = t["Name"]["Key"]
        product = key.rsplit("_", 1)[1]
        desc_key = next(k for k in (f"{key}_DESCRIPTION", f"{key.rsplit('_', 1)[0]}_DESCRIPTION") if k in en)
        translated = bool(t["_languageSupport"]["Spanish"]) and key not in ES_OVERRIDES
        es_name, es_desc = (es[key], es[desc_key]) if translated else ES_OVERRIDES[key]
        scenarios.append({
            "id": slug(en[key]),
            "name": {"en": en[key], "es": es_name},
            "description": {"en": paragraphs(en[desc_key]), "es": paragraphs(es_desc)},
            "expansion": PRODUCTS.get(product, "core"),
            # Sold as an in-app purchase (has a Steam SKU) rather than in a physical box.
            **({"digital": True} if t["_skus"]["Steam"] else {}),
            "difficulty": t["DifficultyLevel"],
            "minutes": [t["MinDuration"], t["MaxDuration"]],
            "cover": Path(t["Image"]["Path"]).stem,
            "order": t["_id"],
            "esVerified": translated,
        })

    scenarios.sort(key=lambda s: s["order"])
    for s in scenarios:
        del s["order"]
    OUT.write_text(json.dumps(scenarios, ensure_ascii=False, indent=2) + "\n")
    print(f"{len(scenarios)} scenarios -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
