#!/usr/bin/env -S uv run --script
# /// script
# dependencies = ["fonttools", "brotli"]
# ///
"""Makes src/fonts/ from the fonts installed on this machine.

Bai Jamjuree Taper gets figures of equal width (tnum), which it lacks: without them a running timer shakes. M PLUS Code
Taper loses its Japanese, which would be 1 MB; the system's font shows that.
"""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables

source = Path(sys.argv[1] if len(sys.argv) > 1 else "~/Library/Fonts").expanduser()
target = Path(__file__).parent.parent / "src/fonts"
latin = "U+0020-024F,U+02C6-02DD,U+2000-206F,U+20AC,U+2100-218F,U+2190-21FF,U+2200-22FF,U+2500-25FF,U+FEFF,U+FFFD"


def even_figures(font: TTFont) -> None:
    glyphs, widths, names = font["glyf"], font["hmtx"], font.getBestCmap()
    figures = [names[ord(c)] for c in "0123456789"]
    width = max(widths[g][0] for g in figures)
    even = {}
    for g in figures:
        shift = (width - widths[g][0]) // 2
        pen = TTGlyphPen(glyphs)
        pen.addComponent(g, (1, 0, 0, 1, shift, 0))
        even[g] = f"{g}.tnum"
        glyphs[even[g]] = pen.glyph()
        widths[even[g]] = (width, widths[g][1] + shift)
    font.setGlyphOrder(glyphs.glyphOrder)

    gsub = font["GSUB"].table
    lookup = otTables.Lookup()
    lookup.LookupType, lookup.LookupFlag, lookup.SubTableCount = 1, 0, 1
    lookup.SubTable = [otTables.SingleSubst()]
    lookup.SubTable[0].mapping = even
    gsub.LookupList.Lookup.append(lookup)
    gsub.LookupList.LookupCount += 1
    record = otTables.FeatureRecord()
    record.FeatureTag, record.Feature = "tnum", otTables.Feature()
    record.Feature.FeatureParams = None
    record.Feature.LookupListIndex, record.Feature.LookupCount = [gsub.LookupList.LookupCount - 1], 1
    gsub.FeatureList.FeatureRecord.append(record)
    gsub.FeatureList.FeatureCount += 1
    for script in gsub.ScriptList.ScriptRecord:
        for system in [script.Script.DefaultLangSys, *(r.LangSys for r in script.Script.LangSysRecord)]:
            if system:
                system.FeatureIndex.append(gsub.FeatureList.FeatureCount - 1)
                system.FeatureCount += 1


for name, unicodes in {
    "BaiJamjureeTaper-Regular": f"{latin},U+0E00-0E7F",
    "BaiJamjureeTaper-Bold": f"{latin},U+0E00-0E7F",
    "MPLUSCodeTaper-Regular": latin,
    "MPLUSCodeTaper-Bold": latin,
}.items():
    font = TTFont(source / f"{name}.ttf")
    if name.startswith("Bai"):
        even_figures(font)
    options = subset.Options(flavor="woff2", layout_features=["ccmp", "locl", "liga", "kern", "mark", "mkmk", "tnum"], name_IDs=[0, 1, 2, 4, 6, 13, 14])
    small = subset.Subsetter(options)
    small.populate(unicodes=subset.parse_unicodes(unicodes.replace("U+", "")))
    small.subset(font)
    target.mkdir(parents=True, exist_ok=True)
    subset.save_font(font, target / f"{name}.woff2", options)
    print(name, (target / f"{name}.woff2").stat().st_size // 1024, "KB")
