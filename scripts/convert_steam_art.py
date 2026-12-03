"""Turn the raw Steam dump (scripts/extract_steam_art.py) into app art.

Reads src/assets/official/steam/ (never modified) and writes:
  steam/investigators/oval_fixed/   oval portraits restored to their real 3:4 aspect
  steam/scenarios_fixed/            scenario covers restored to 3:4
  steam/features_clean/             map features with the green editor border removed
  steam/backgrounds/menu_composite.png   the main-menu mansion scene rebuilt from its layers
  steam/webp/{investigators,monsters,scenarios,features,cards}/   webp versions, named by app id
and copies the webp files into src/assets/official/{investigators,monsters,scenarios,features,backgrounds,cards}/,
which is what the app loads (committed; © Fantasy Flight Games). steam/ itself is git-ignored.

The game stores oval art squashed into square textures and stretches it back
when drawing. Matching each Oval_ portrait against its undistorted Circle_
version gives a horizontal squash of 0.745 (±0.003 over all 40), i.e. 3:4.
Investigators and scenarios use the restored ovals, trimmed to the oval.
Scenario ids come from src/data/scenarios.json (scripts/extract_steam_scenarios.py),
card ids from src/data/cards.json (scripts/extract_steam_cards.py).

Usage: <venv with Pillow>/bin/python -I scripts/convert_steam_art.py
"""
import json
import re
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OFFICIAL = ROOT / "src" / "assets" / "official"
STEAM = OFFICIAL / "steam"
WEBP = STEAM / "webp"

OVAL_ASPECT = 3 / 4  # width / height
GREEN_BORDER = 7  # px cropped from each side (border is 4–6 px + antialiasing)

# Steam names that don't slug to the app id
INVESTIGATOR_IDS: dict[str, str] = {}
MONSTER_IDS = {"lloiger": "lloigor", "serpentperson": "serpent-person", "temple-guard": "temple-guardian"}

# rule id -> feature images (suffix becomes part of the file name: <rule>-<suffix>.webp)
FEATURES = {
    "barricade": [("indoor", "BarricadeInterior"), ("outdoor", "BarricadeExterior")],
    "secret-passage": [
        ("indoor", "SecretPassageInterior"),
        ("outdoor", "SecretPassageExterior"),
        # the app also draws Secret Passages as trapdoors
        ("trapdoor-indoor", "TrapDoorInterior"),
        ("trapdoor-outdoor", "TrapDoorExterior"),
    ],
    "darkness": [("", "Darkness")],
    "fire": [("", "Fire")],
    "rift": [("", "Rift")],
    "overgrowth": [("", "Overgrowth")],
    "rubble": [("", "Rubble")],
    "sight-token": [("", "Sight")],
    "explore-action": [("", "Explore")],
    "search-action": [("", "Search")],
    "interact-action": [("", "Interact")],
}


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def has_green_border(im: Image.Image) -> bool:
    r, g, b, a = im.convert("RGBA").getpixel((1, im.height // 2))
    return a > 0 and g > 150 and r < 90 and b < 90


def unsquash(src: Path, dest: Path) -> None:
    im = Image.open(src)
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.resize((im.width, round(im.width / OVAL_ASPECT)), Image.LANCZOS).save(dest)


def trimmed(path: Path) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    return im.crop(im.getchannel("A").getbbox())


def webp(im: Image.Image, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "WEBP", quality=86, method=6)


def publish(kind: str) -> int:
    """Replace the app's art for `kind` with the freshly converted webp files."""
    target = OFFICIAL / kind
    if target.exists():
        shutil.rmtree(target)
    shutil.copytree(WEBP / kind, target)
    return len(list(target.glob("*.webp")))


def compose_menu() -> Image.Image:
    """The game draws its menu as separate parallax layers; stack them into one picture.

    Positions are eyeballed to look like the menu. Each bush has a hard cut edge
    meant to sit off-screen, so Bush_Right goes on the left and vice versa.
    """
    w, h = 1600, 1000
    layer = lambda name: Image.open(STEAM / "backgrounds" / f"{name}.png").convert("RGBA")  # noqa: E731
    canvas = layer("Sky_Color").resize((w, h), Image.BICUBIC)
    for name, width, x, bottom in [
        ("Scenery_Trees_Left", 640, -80, h - 80),
        ("Scenery_Trees_Right", 800, 880, h - 100),
        ("Scenery_Mansion", 1000, 300, h + 110),  # its opaque ground strip ends up below the frame
        ("Scenery_Bush_Right", 820, -100, h + 30),
        ("Scenery_Bush_Left", 820, 880, h + 30),
        ("Scenery_Fence", 1500, 50, h + 90),
    ]:
        im = layer(name)
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        canvas.alpha_composite(im, (x, bottom - im.height))
    canvas = canvas.convert("RGB")
    canvas.save(STEAM / "backgrounds" / "menu_composite.png")
    return canvas


def main() -> None:
    for p in sorted((STEAM / "investigators/oval").glob("*.png")):
        unsquash(p, STEAM / "investigators/oval_fixed" / p.name)
    for p in sorted((STEAM / "scenarios").glob("*.png")):
        unsquash(p, STEAM / "scenarios_fixed" / p.name)

    for p in sorted((STEAM / "investigators/oval_fixed").glob("*.png")):
        sid = slug(p.stem.removeprefix("Oval_Investigator_"))
        webp(trimmed(p), WEBP / "investigators" / f"{INVESTIGATOR_IDS.get(sid, sid)}.webp")

    for s in json.loads((ROOT / "src/data/scenarios.json").read_text()):
        webp(trimmed(STEAM / "scenarios_fixed" / f"{s['cover']}.png"), WEBP / "scenarios" / f"{s['id']}.webp")

    for p in sorted((STEAM / "monsters").glob("*.png")):
        sid = slug(p.stem.removeprefix("Monster_"))
        webp(Image.open(p).convert("RGBA"), WEBP / "monsters" / f"{MONSTER_IDS.get(sid, sid)}.webp")

    for p in sorted((STEAM / "features").glob("*.png")):
        im = Image.open(p).convert("RGBA")
        if has_green_border(im):
            b = GREEN_BORDER
            im = im.crop((b, b, im.width - b, im.height - b))
        (STEAM / "features_clean").mkdir(parents=True, exist_ok=True)
        im.save(STEAM / "features_clean" / p.name)
    for rule, images in FEATURES.items():
        for suffix, name in images:
            im = Image.open(STEAM / "features_clean" / f"Feature_{name}.png").convert("RGBA")
            webp(im, WEBP / "features" / f"{rule}{'-' + suffix if suffix else ''}.webp")

    webp(compose_menu(), WEBP / "backgrounds" / "home.webp")

    # Item and Spell icons, found by the texture name the app uses for each card.
    icons = {p.stem: p for folder in ("items/common", "items/unique", "spells") for p in (STEAM / folder).glob("*.png")}
    for c in json.loads((ROOT / "src/data/cards.json").read_text()):
        if c.get("image") in icons:
            webp(Image.open(icons[c["image"]]).convert("RGBA"), WEBP / "cards" / f"{c['id']}.webp")

    for kind in ("investigators", "monsters", "scenarios", "features", "backgrounds", "cards"):
        print(f"{publish(kind):4}  {kind}")


if __name__ == "__main__":
    main()
