"""Generate src/data/cards.json (Common Items, Unique Items, Spells, Conditions) from the Steam app's own data.

The app only knows the cards' names, not their printed text, so that is what we take:
  - official EN/ES names from the localization bundle;
  - type, product and attack categories from the item definitions and product lists in sharedassets0.assets.

The app's item "traits" are internal tags it uses to pick items for the story. Only the ones the app
also shows to players are kept: the attack categories it asks for when attacking (Heavy Weapon,
Bladed Weapon, Firearm, Spell) and Light Source.

Conditions are not item definitions. Their product is the first one whose monsters use them
(checked against the monster attack texts); the six from the core game are in the Rules Reference.

Usage:
  python3 -m venv <venv> && <venv>/bin/pip install UnityPy TypeTreeGeneratorAPI
  <venv>/bin/python -I scripts/extract_steam_cards.py [path/to/Mansions of Madness]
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
OUT = ROOT / "src" / "data" / "cards.json"
DEFAULT_GAME = Path.home() / ".local/share/Steam/steamapps/common/Mansions of Madness"
UNITY_VERSION = "2022.3.62f2"

# Conversion kits (MAD21, MAD22) bring no items of their own; MAD00 is the app's debug product.
PRODUCTS = {"MAD20": "core", "MAD23": "btt", "MAD25": "soa", "MAD26": "sot", "MAD27": "hj", "MAD28": "pots"}
KINDS = {0: "common", 1: "spell", 2: "unique"}

# Bit flags of the app's ItemTraits enum (Assembly-CSharp.dll) that we show.
TRAITS = {1 << 1: "heavy", 1 << 2: "bladed", 1 << 3: "firearm", 1 << 7: "light", 1 << 12: "attackSpell"}

CONDITIONS = {
    "CONDITION_CRIPPLED": "core",  # "Wounded"
    "CONDITION_INSANE": "core",
    "CONDITION_DAZED": "core",
    "CONDITION_FOCUSED": "core",
    "CONDITION_RESTRAINED": "core",
    "CONDITION_STUNNED": "core",
    "CONDITION_MESMERIZED": "btt",
    "CONDITION_RIGHTEOUS": "soa",
    "CONDITION_STRESSED": "sot",
    "CONDITION_LOST_IN_TIME_AND_SPACE": "hj",
    "CONDITION_FEARLESS": "pots",
    "CONDITION_POISONED": "pots",
}

KIND_ORDER = ["common", "unique", "spell", "condition"]
EXP_ORDER = list(PRODUCTS.values())


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def plain(s: str) -> str:
    """Drop the app's [i]…[/i] markup."""
    return re.sub(r"\[/?[a-z]+\]", "", s).strip()


def localization(bundle: Path, lang: str) -> dict[str, str]:
    env = UnityPy.load(str(bundle))
    for obj in env.objects:
        if obj.type.name == "TextAsset" and obj.peek_name() == f"Localization_{lang}":
            script = obj.read().m_Script
            text = script if isinstance(script, str) else script.decode("utf-8")
            return {row[0]: row[1] for row in csv.reader(io.StringIO(text.lstrip("﻿"))) if len(row) >= 2}
    raise SystemExit(f"Localization_{lang} not found in {bundle}")


def main() -> None:
    game = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_GAME
    data = game / "Mansions of Madness_Data"
    loc_bundle = data / "StreamingAssets/AssetBundles/2.1.6/Windows/localization/main"
    en, es = localization(loc_bundle, "en"), localization(loc_bundle, "es")

    env = UnityPy.load(str(data / "sharedassets0.assets"))
    generator = TypeTreeGenerator(UNITY_VERSION)
    generator.load_local_game(str(game))
    env.typetree_generator = generator

    items: dict[int, dict] = {}
    products: dict[str, list[int]] = {}
    for obj in env.objects:
        if obj.type.name != "MonoBehaviour":
            continue
        raw = obj.get_raw_data()
        if b"ITEM_" not in raw and b"SPELL_" not in raw and b"PRODUCT_TITLE_" not in raw:
            continue
        try:
            t = obj.read_typetree()
        except EOFError:  # other script types the generated typetree can't parse
            continue
        if {"Traits", "Type", "Name", "Image"} <= t.keys():
            items[obj.path_id] = t
        elif "ProductCode" in t and t["m_Name"][:5] in PRODUCTS:
            products[t["m_Name"][:5]] = [e["item"]["m_PathID"] for e in t["Items"]]

    cards = []
    for path_id, t in items.items():
        # The first product that lists it (the core game before expansions, e.g. Torch is in both).
        code = next((c for c in PRODUCTS if path_id in products.get(c, [])), None)
        if code is None:  # defined in the app but in no product: not a physical card
            continue
        key = t["Name"]["Key"]
        cards.append({
            "id": slug(en[key]),
            "kind": KINDS[t["Type"]],
            "name": {"en": plain(en[key]), "es": plain(es[key])},
            "expansion": PRODUCTS[code],
            "traits": [name for bit, name in TRAITS.items() if t["Traits"] & bit],
            "image": Path(t["Image"]["Path"]).stem,
        })
    for key, expansion in CONDITIONS.items():
        cards.append({
            "id": slug(en[key]),
            "kind": "condition",
            "name": {"en": plain(en[key]), "es": plain(es[key])},
            "expansion": expansion,
            "traits": [],
        })

    ids = [c["id"] for c in cards]
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        raise SystemExit(f"duplicate ids: {dupes}")
    cards.sort(key=lambda c: (KIND_ORDER.index(c["kind"]), EXP_ORDER.index(c["expansion"]), c["name"]["en"].lower()))
    OUT.write_text(json.dumps(cards, ensure_ascii=False, indent=2) + "\n")
    print(f"{len(cards)} cards -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
