"""Bundle the game into a self-contained index.html using only Python 3."""
from pathlib import Path

PARK = Path(__file__).resolve().parent
OUTPUT = PARK.parent / "index.html"
MODULES = (
    "lagoon.js", "program.js", "rider.js", "park.js", "water.js",
    "aerial.js", "overlook.js", "play.js",
)


def build():
    template = (PARK / "shell.html").read_text(encoding="utf-8")
    if template.count("/*BUNDLE*/") != 1:
        raise ValueError("Expected one bundle marker in shell.html")
    source = "\n".join((PARK / name).read_text(encoding="utf-8") for name in MODULES)
    OUTPUT.write_bytes(template.replace("/*BUNDLE*/", source).encode("utf-8"))
    print(OUTPUT.name, OUTPUT.stat().st_size, "bytes")


if __name__ == "__main__":
    build()
