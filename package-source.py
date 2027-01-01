"""Create a private source archive of the game for backups.

The archive is written to the project root, outside dist/, so it is never
served by Vercel. It is also listed in .gitignore and .vercelignore.
"""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
root = Path(__file__).resolve().parent
output = root / "Swarajya-source.zip"
with ZipFile(output, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
    for f in ("README.md", "vercel.json", "package-source.py", "test.mjs", "smoke.mjs"):
        archive.write(root / f, f)
    for p in sorted((root / "dist").iterdir()):
        if p.is_file() and p.suffix in {".mp4", ".webm", ".js", ".css", ".html", ".svg", ".webp", ".mp3", ".woff2", ".txt"}:
            archive.write(p, p.relative_to(root))
print(output.name, output.stat().st_size)
