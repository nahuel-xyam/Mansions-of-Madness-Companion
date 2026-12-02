"""Crop official art (personal use only) from the Conversion Kit PDFs in files/.

Output goes to src/assets/official/ which is git-ignored. The app picks up
whatever exists there via import.meta.glob, so missing art is fine.

Usage: python3 -I scripts/extract_official_art.py
Requires poppler-utils (pdftoppm, pdftotext) and Pillow.
"""
import json
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FILES = ROOT / "files"
OUT = ROOT / "src" / "assets" / "official"
DPI = 200


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace('"', "")).strip("-")


def render(pdf: Path, page: int, tmp: Path) -> Image.Image:
    prefix = tmp / f"p{page}"
    subprocess.run(["pdftoppm", "-f", str(page), "-l", str(page), "-r", str(DPI), "-singlefile", "-png", str(pdf), str(prefix)], check=True)
    return Image.open(f"{prefix}.png").convert("RGB")


def page_text(pdf: Path, page: int) -> str:
    return subprocess.run(["pdftotext", "-f", str(page), "-l", str(page), "-raw", str(pdf), "-"], capture_output=True, text=True, check=True).stdout


def page_size(pdf: Path, page: int) -> tuple[float, float]:
    info = subprocess.run(["pdfinfo", "-f", str(page), "-l", str(page), str(pdf)], capture_output=True, text=True, check=True).stdout
    m = re.search(rf"Page\s+{page} size:\s+([\d.]+) x ([\d.]+)", info)
    return float(m[1]), float(m[2])


def crop_frac(img: Image.Image, x0: float, y0: float, x1: float, y1: float) -> Image.Image:
    w, h = img.size
    return img.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))


def save(img: Image.Image, path: Path, max_w: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if img.width > max_w:
        img = img.resize((max_w, round(img.height * max_w / img.width)), Image.LANCZOS)
    img.save(path, "WEBP", quality=82)


def investigators(tmp: Path, known: set[str]) -> list[str]:
    pdf = FILES / "conversion_kit_investigator_cards.pdf"
    pages = int(re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout)[1])
    done = []
    for page in range(1, pages + 1, 2):  # odd pages are card fronts
        text = page_text(pdf, page)
        match = next((n for n in known if n.replace('"', "").lower() in text.replace('"', "").replace("“", "").replace("”", "").lower()), None)
        if not match:
            print(f"  ! investigator page {page}: no known name found")
            continue
        img = render(pdf, page, tmp)
        save(crop_frac(img, 0.035, 0.06, 0.355, 0.70), OUT / "investigators" / f"{slug(match)}.webp", 480)
        done.append(match)
    return done


def monsters(tmp: Path, known: dict[str, str]) -> list[str]:
    pdf = FILES / "conversion_kit_monsters_tokens.pdf"
    pages = int(re.search(r"Pages:\s+(\d+)", subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True).stdout)[1])
    rows = [(0.040, 0.330), (0.336, 0.625), (0.632, 0.921)]
    done = []
    for page in range(1, pages + 1, 2):  # odd pages are token fronts (A), even are backs (B)
        img = render(pdf, page, tmp)
        pw, ph = page_size(pdf, page)
        for y0, y1 in rows:
            # Read only the text inside this token's box to identify it.
            box = ["-x", str(round(0.062 * pw)), "-y", str(round(y0 * ph)), "-W", str(round(0.406 * pw)), "-H", str(round((y1 - y0) * ph))]
            text = subprocess.run(["pdftotext", "-f", str(page), "-l", str(page), "-r", "72", *box, "-raw", str(pdf), "-"], capture_output=True, text=True, check=True).stdout.lower()
            mid = next((m for en, m in sorted(known.items(), key=lambda kv: -len(kv[0])) if en.lower() in text), None)
            if not mid:
                print(f"  ! monster page {page} row {y0}: not identified")
                continue
            save(crop_frac(img, 0.062, y0, 0.468, y1 - 0.004), OUT / "monsters" / f"{mid}.webp", 420)
            done.append(mid)
    return done


def main() -> None:
    inv = json.loads((ROOT / "src/data/investigators.json").read_text())
    mon = json.loads((ROOT / "src/data/monsters.json").read_text())
    known_inv = {i["name"] for i in inv}
    known_mon = {m["name"]["en"]: m["id"] for m in mon}
    known_mon["Mi-go"] = "mi-go"
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        a = investigators(tmp, known_inv)
        b = monsters(tmp, known_mon)
    print(f"investigators ({len(a)}): {', '.join(sorted(a))}")
    print(f"monsters ({len(set(b))}): {', '.join(sorted(set(b)))}")


if __name__ == "__main__":
    main()
