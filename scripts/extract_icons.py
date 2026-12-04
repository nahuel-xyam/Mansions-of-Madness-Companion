"""Extract the game's text icons (Success, Investigation, Action, the six attributes) as SVG files.

The official rulebooks embed the "MansionsofMadness2nd" icon font. Each PDF only carries the
glyphs it uses, so every PDF in files/ is read and each icon is found by its outline.
Writes src/assets/official/icons/<name>.svg (© Fantasy Flight Games), drawn in currentColor so
the app can tint them.

Usage:
  python3 -m venv <venv> && <venv>/bin/pip install pymupdf fonttools
  <venv>/bin/python -I scripts/extract_icons.py
"""
import hashlib
import io
from pathlib import Path

import pymupdf
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FILES = ROOT / "files"
OUT = ROOT / "src" / "assets" / "official" / "icons"

# md5 of each glyph's SVG outline (first 8 hex digits) -> icon name
ICONS = {
    "09febbe2": "success",
    "a870d078": "investigation",
    "eecbed37": "action",
    "0a07787c": "strength",
    "962eefb8": "agility",
    "c8f1ee18": "observation",
    "22294576": "lore",
    "583b034c": "influence",
    "218cdc52": "will",
}


def outline(glyph_set, name: str) -> str:
    pen = SVGPathPen(glyph_set)
    glyph_set[name].draw(pen)
    return pen.getCommands()


def svg(glyph_set, name: str) -> str:
    """The glyph flipped to SVG coordinates and cropped to its own bounds (plus a small margin)."""
    bounds = BoundsPen(glyph_set)
    glyph_set[name].draw(bounds)
    x0, y0, x1, y1 = bounds.bounds
    pen = SVGPathPen(glyph_set)
    glyph_set[name].draw(TransformPen(pen, (1, 0, 0, -1, 0, 0)))
    m = 20
    w, h = x1 - x0 + 2 * m, y1 - y0 + 2 * m
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0 - m:.0f} {-y1 - m:.0f} {w:.0f} {h:.0f}">'
        f'<path fill="currentColor" d="{pen.getCommands()}"/></svg>\n'
    )


def main() -> None:
    found: dict[str, str] = {}
    for pdf in sorted(FILES.glob("*.pdf")):
        doc = pymupdf.open(pdf)
        xrefs = {f[0] for page in doc for f in page.get_fonts(full=True) if "MansionsofMadness2nd" in f[3]}
        for xref in xrefs:
            font = TTFont(io.BytesIO(doc.extract_font(xref)[3]))
            glyph_set = font.getGlyphSet()
            for g in font.getGlyphOrder():
                d = outline(glyph_set, g)
                icon = ICONS.get(hashlib.md5(d.encode()).hexdigest()[:8]) if d else None
                if icon and icon not in found:
                    found[icon] = svg(glyph_set, g)
    missing = set(ICONS.values()) - found.keys()
    if missing:
        raise SystemExit(f"icons not found in files/: {sorted(missing)}")
    OUT.mkdir(parents=True, exist_ok=True)
    for icon, content in sorted(found.items()):
        (OUT / f"{icon}.svg").write_text(content)
    print(f"{len(found)} icons -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
