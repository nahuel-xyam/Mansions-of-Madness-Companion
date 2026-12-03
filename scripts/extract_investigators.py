"""Extract investigators from the English Investigator List PDF and merge Spanish text.

Usage: python3 scripts/extract_investigators.py > src/data/investigators.json
Requires poppler-utils (pdftotext). Source PDF lives in files/ (git-ignored).
Spanish text follows docs/glossary.md; it is NOT yet checked against official
Spanish cards, so every entry is marked esVerified: false.
"""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / "files" / "Copia de Mansions of Madness, 2e - Investigator List.pdf"

EXP = {
    "Core": ("core", None),
    "RN": ("rn", None),
    "BTT": ("btt", None),
    "SoA": ("soa", None),
    "SoT": ("sot", None),
    "HJ": ("hj", None),
    "PoTS": ("pots", None),
    "SM / CoTW": ("sm", "cotw"),
    "SM / FA": ("sm", "fa"),
}

# Fixes for typos in the source list.
EN_FIX = {
    "Once per found": "Once per round",
    "convert an MG": "convert a MG",
    "two MG to ES": "two MGs to ESs",
    "two MG to EDs": "two MGs to ESs",
    "Resolve a horror check": "resolve a Horror check",
    "cannot become Stunned or Restrained": "cannot become Stunned or Restrained.",
}

# Typos in the source list -> official name
NAME_FIX = {"Jim Culvert": "Jim Culver"}

# name -> (title_es, ability_es)
ES = {
    '"Ashcan" Pete': ("El Vagabundo", "Empiezas la partida con el Objeto único Duke."),
    "Agatha Crane": ("La Parapsicóloga", "Después de resolver una tirada de Horror, gana 1 Pista."),
    "Agnes Baker": ("La Camarera", "Empiezas la partida con el Hechizo Tormenta de Espíritus."),
    "Akachi Onyele": ("La Chamana", "Los efectos no pueden hacerte descartar Pistas a menos que tú lo elijas."),
    "Amanda Sharpe": ("La Estudiante", "Puedes realizar dos pasos de rompecabezas adicionales al intentar resolver un rompecabezas."),
    "Bob Jenkins": ("El Vendedor", "Una vez por ronda, cuando gastes una acción para interactuar con un Personaje, puedes poner boca abajo 1 carta de Horror o descartar 1 carta de Horror boca abajo."),
    "Carolyn Fern": ("La Psicóloga", "Acción: Tú u otro investigador dentro de tu alcance pone boca abajo 1 carta de Horror o descarta 1 carta de Horror boca abajo."),
    "Carson Sinclair": ("El Mayordomo", "Acción: Otro investigador dentro de tu alcance puede realizar 1 acción. Activa esta capacidad solo una vez por ronda."),
    "Charlie Kane": ("El Político", "Mientras estés al alcance de un Personaje, puedes convertir una Investigación en un Éxito. Activa esta capacidad solo una vez por tirada."),
    "Daniela Reyes": ("La Mecánica", "Cuando se resuelve un rompecabezas, puedes ganar 2 Pistas o descartar 1 carta de Horror."),
    "Darrell Simmons": ("El Fotógrafo", "Una vez por ronda, si fueras a ganar una Pista, puedes adquirir el estado Concentrado en su lugar."),
    "Dexter Drake": ("El Mago", "Una vez por ronda, cuando ganes un Hechizo, adquieres el estado Concentrado."),
    "Diana Stanley": ("La Sectaria Redimida", "Si fueras a sufrir 2 o más de Horror, sufres 1 de Horror menos."),
    "Father Mateo": ("El Sacerdote", "Acción: Otro investigador dentro de tu alcance adquiere el estado Concentrado. Activa esta capacidad solo una vez por ronda."),
    "Finn Edwards": ("El Contrabandista", "Una vez por ronda, puedes moverte 1 espacio antes o después de realizar una acción de búsqueda."),
    "Gloria Goldberg": ("La Escritora", "Al comienzo de tu turno, si no tienes Pistas, gana 1 Pista."),
    "Harvey Walters": ("El Profesor", "Acción: Otro investigador dentro de tu alcance gana 1 Pista. Activa esta capacidad solo una vez por ronda."),
    "Jenny Barnes": ("La Diletante", "Acción: Si no tienes Pistas, gana 2 Pistas y descarta 1 carta de Horror."),
    "Jim Culver": ("El Músico", "Empiezas la partida con el Objeto único Trompeta Dorada."),
    "Joe Diamond": ("El Detective Privado", "Si gastas una Pista para convertir una Investigación en un Éxito, puedes convertir hasta dos Investigaciones en Éxitos."),
    "Kate Winthrop": ("La Científica", "Empiezas la partida con el Objeto único Estabilizador de Flujo."),
    "Leo Anderson": ("El Jefe de Expedición", "Una vez por ronda, cuando realices una acción de movimiento, otro investigador puede moverse 1 espacio."),
    "Lily Chen": ("La Artista Marcial", "Mientras ataques desarmada, si un monstruo fuera a sufrir 1 o más de Daño, sufre 2 de Daño adicionales."),
    "Mandy Thompson": ("La Investigadora", "Una vez por ronda, cuando ganes una Pista, gana 1 Pista adicional."),
    "Marie Lambeau": ("La Artista", "Al comienzo de tu turno, puedes lanzar un Hechizo sin gastar una acción."),
    "Michael McGlen": ("El Gánster", "Cada vez que un monstruo sea derrotado, adquieres el estado Concentrado."),
    "Minh Thi Phan": ("La Secretaria", "Una vez por ronda, tú u otro investigador dentro de tu alcance puede volver a tirar 1 dado al resolver una tirada."),
    "Monterey Jack": ("El Arqueólogo", "Los demás investigadores en tu espacio no necesitan evitar a los monstruos."),
    "Norman Withers": ("El Astrónomo", "Acción: Si estás en un espacio exterior, gana 2 Pistas o descarta 1 carta de Horror. Activa esta capacidad solo una vez por ronda."),
    "Preston Fairmont": ("El Millonario", "Una vez por ronda, cuando ganes un Objeto, puedes poner boca abajo 1 carta de Horror o descartar 1 carta de Horror boca abajo."),
    "Rita Young": ("La Atleta", "Puedes moverte 1 espacio adicional como parte de una acción de movimiento."),
    "Silas Marsh": ("El Marinero", "Una vez por ronda, puedes poner boca arriba 1 carta de Horror para volver a tirar uno o todos tus dados al resolver una tirada."),
    "Sister Mary": ("La Monja", "Una vez por ronda, otro investigador dentro de tu alcance puede convertir una Investigación en un Éxito al resolver una tirada."),
    "Tommy Muldoon": ("El Policía Novato", "Empiezas la partida con el Objeto único Becky."),
    "Trish Scarborough": ("La Espía", "Una vez por ronda, puedes convertir hasta dos Investigaciones en Éxitos al realizar una acción de búsqueda."),
    "Ursula Downs": ("La Exploradora", "Una vez por ronda, puedes moverte 1 espacio antes o después de realizar una acción de exploración o de resolver los efectos de una ficha de Vistazo."),
    "Vincent Lee": ("El Doctor", "Acción: Tú u otro investigador dentro de tu alcance pone boca abajo 1 carta de Daño o descarta 1 carta de Daño boca abajo."),
    "Wendy Adams": ("La Pilluela", "No puedes adquirir los estados Aturdido ni Inmovilizado."),
    "William Yorick": ("El Sepulturero", "Cada vez que un monstruo sea derrotado, gana 1 Pista."),
    "Wilson Richards": ("El Manitas", "Después de resolver una tirada de Horror, adquieres el estado Concentrado."),
}

ROW = re.compile(
    r"^(?P<name>.+?)\s{2,}(?P<title>The [A-Za-z ]+?)\s{2,}(?P<hp>\d+)\s+(?P<san>\d+)\s+"
    r"(?P<ability>.+?)\s{2,}(?P<s>\d)\s+(?P<a>\d)\s+(?P<o>\d)\s+(?P<l>\d)\s+(?P<i>\d)\s+(?P<w>\d)\s+(?P<exp>.+)$"
)
# Some rows have only one space between name and title in the layout output.
ROW_TIGHT = re.compile(r"^(?P<name>\S+ \S+) (?P<rest>The .+)$")


def slug(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def expand_icons(text: str) -> str:
    text = re.sub(r"\bMGs\b", "Magnifying Glasses", text)
    text = re.sub(r"\bMG\b", "Magnifying Glass", text)
    text = re.sub(r"\bESs\b", "Elder Signs", text)
    return re.sub(r"\bES\b", "Elder Sign", text)


def main() -> None:
    raw = subprocess.run(["pdftotext", "-layout", str(PDF), "-"], capture_output=True, text=True, check=True).stdout
    out = []
    for line in raw.splitlines():
        line = line.rstrip()
        m = ROW.match(line)
        if not m:
            t = ROW_TIGHT.match(line)
            if t:
                m = ROW.match(f"{t['name']}  {t['rest']}")
        if not m:
            continue
        name = m["name"].strip()
        name = NAME_FIX.get(name, name)
        ability = m["ability"].strip()
        for bad, good in EN_FIX.items():
            ability = ability.replace(bad, good)
        exp, origin = EXP[m["exp"].strip()]
        title_es, ability_es = ES[name]
        entry = {
            "id": slug(name),
            "name": name,
            "title": {"en": m["title"].strip(), "es": title_es},
            "health": int(m["hp"]),
            "sanity": int(m["san"]),
            "stats": {k: int(m[c]) for k, c in zip(
                ["strength", "agility", "observation", "lore", "influence", "will"], "saoliw")},
            "ability": {"en": expand_icons(ability), "es": ability_es},
            "expansion": exp,
            "esVerified": False,
        }
        if origin:
            entry["origin"] = origin
        out.append(entry)
    missing = set(ES) - {o["name"] for o in out}
    if missing:
        sys.exit(f"Rows not parsed: {sorted(missing)}")
    json.dump(out, sys.stdout, ensure_ascii=False, indent=2)
    print()


if __name__ == "__main__":
    main()
