"""Keep Shikimori's full activity link text accessible, showing just the count."""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

font = FontBuilder(1000, isTTF=True)
glyphs = ['.notdef', 'label']
font.setupGlyphOrder(glyphs)
# Digits fall through to the active typeface.
font.setupCharacterMap({n: 'label' for n in range(32, 0x530) if not 48 <= n <= 57})
font.setupGlyf({key: TTGlyphPen(None).glyph() for key in glyphs})
font.setupHorizontalMetrics({key: (0, 0) for key in glyphs})
font.setupHorizontalHeader(ascent=800, descent=-200)
font.setupNameTable(dict(familyName='Nagi Activity', styleName='Regular'))
font.setupOS2()
font.setupPost()
font.font.flavor = 'woff'
font.font.recalcTimestamp = False
font.font['head'].created = font.font['head'].modified = 3800000000
font.save(Path(__file__).resolve().parents[1] / 'public/nagi-activity.woff')
