"""Refresh the bundled Chinese glyphs. Optional, not part of npm build.

Run with fonttools[woff] installed. Supply the official variable TTF via
python scripts/subset-font.py SourceHanSansCN-VF.ttf [additional.md ...]
https://github.com/adobe-fonts/source-han-sans/tree/release/Variable/TTF/Subset
"""

import hashlib
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
output = root / "src/fonts"
source = Path(sys.argv[1])
if hashlib.sha256(source.read_bytes()).hexdigest() != "25a01e41b5cc99893eb35a6cd2cc7611841dc19eb03cbaf7f0c1de8210f2ba0b":
    raise SystemExit("Expected Adobe Source Han Sans CN VF 2.005, see the download link above.")

# Keep project-distributed strings independent of private decks and .env.
samples = ["components-ppt.md", "追光手记-ppt.md", "workshop-ppt.md"]
files = [p for p in (root / "src").rglob("*") if p.suffix in {".ts", ".vue", ".css", ".json"}]
files.extend(root / "md" / name for name in samples)
files.extend(Path(p) for p in sys.argv[2:])
characters = {ord(c) for p in files if p.is_file() for c in p.read_text("utf-8") if ord(c) >= 0x3000}
characters.update(range(0x3000, 0x3040))
font = TTFont(source, recalcTimestamp=False)
options = subset.Options()
options.name_IDs = ["*"]
options.name_languages = [0x409]
options.hinting = False
subsetter = subset.Subsetter(options=options)
subsetter.populate(unicodes=characters)
subsetter.subset(font)

# Rename the modified font and PostScript instances, retain attribution, and
# include the OFL in name ID 13 so it travels with every self-contained file.
names = font["name"]
for entry in names.names:
    if entry.nameID in {1, 3, 4, 6, 16, 21, 25} or entry.nameID >= 256:
        value = entry.toUnicode().replace("Source Han Sans CN VF", "MD2PPT Han")
        value = value.replace("SourceHanSansCNVF", "MD2PPTHan")
        entry.string = value.encode(entry.getEncoding())
names.setName((output / "OFL.txt").read_text("utf-8"), 13, 3, 1, 0x409)
font.flavor = "woff2"
path = output / "md2ppt-han.woff2"
font.save(path)
print(f"{len(font.getBestCmap())} code points, {path.stat().st_size:,} bytes")
