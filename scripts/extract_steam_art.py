"""Dump official art (personal use only) from the Steam app's Unity assets.

Output goes to src/assets/official/steam/<category>/<OriginalName>.png, which
is git-ignored. PNGs are not picked up by the app's import.meta.glob (it only
matches .webp), so this is a raw source to pick from, not app content.

Usage:
  python3 -m venv /tmp/upy && /tmp/upy/bin/pip install UnityPy
  /tmp/upy/bin/python -I scripts/extract_steam_art.py [path/to/Mansions of Madness_Data]
"""
import re
import sys
from pathlib import Path

import UnityPy

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "official" / "steam"
DEFAULT_DATA = Path.home() / ".local/share/Steam/steamapps/common/Mansions of Madness/Mansions of Madness_Data"

# name prefix (case-insensitive) -> output folder
CATEGORIES = [
    (r"Circle_Investigator_", "investigators/circle"),
    (r"Oval_Investigator_", "investigators/oval"),
    (r"Monster_", "monsters"),
    (r"CommonItem_", "items/common"),
    (r"UniqueItem_", "items/unique"),
    (r"Spell_", "spells"),
    (r"Scenario_", "scenarios"),
    (r"Tile_", "tiles"),
    (r"Person_", "people"),
    (r"Feature_", "features"),
    # main-menu scene layers (composed by convert_steam_art.py) and loading screens
    (r"(Scenery_|Sky_Color|LoadingScreen)", "backgrounds"),
]


def category(name: str) -> str | None:
    for prefix, folder in CATEGORIES:
        if re.match(prefix, name, re.IGNORECASE):
            return folder
    return None


def main() -> None:
    data = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_DATA
    sources = [data / "resources.assets", data / "sharedassets1.assets", data / "StreamingAssets/AssetBundles/2.1.6/Windows/scenarios"]
    seen: set[str] = set()
    counts: dict[str, int] = {}
    for src in sources:
        print(f"loading {src.name}…", flush=True)
        env = UnityPy.load(str(src))
        for obj in env.objects:
            if obj.type.name != "Texture2D":
                continue
            name = obj.peek_name()
            folder = category(name)
            if not folder or name.lower() in seen:
                continue
            seen.add(name.lower())
            dest = OUT / folder / f"{name}.png"
            dest.parent.mkdir(parents=True, exist_ok=True)
            obj.read().image.save(dest)
            counts[folder] = counts.get(folder, 0) + 1
    for folder, n in sorted(counts.items()):
        print(f"{n:5}  {folder}")
    print(f"{sum(counts.values()):5}  total -> {OUT}")


if __name__ == "__main__":
    main()
