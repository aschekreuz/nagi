"""Rebuild the tiny display subset with fonttools[woff]. Not a build dependency.

Shikimori supplies totals as text, and paginates rows at 400. Only the trailing
advance changes, so digits remain readable and selectable. The box of a total n
is 4em + n/250 em. CSS can measure that box without walking the list.
"""
from io import BytesIO
from pathlib import Path
from fontTools import subset
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

root = Path(__file__).resolve().parents[1]
font = TTFont(root / 'src/fonts/manrope-latin.woff2', recalcTimestamp=False)
instantiateVariableFont(font, {'wght': 730}, inplace=True)
opts = subset.Options()
opts.name_IDs = ['*']
opts.hinting = False
sub = subset.Subsetter(options=opts)
sub.populate(text='0123456789')
sub.subset(font)
for tag in ['GPOS', 'GDEF', 'GSUB', 'STAT']:
    if tag in font:
        del font[tag]
for rec in font['name'].names:
    if rec.nameID in (1, 3, 4, 6, 16):
        rec.string = ('NagiTotal' if rec.nameID == 6 else 'Nagi Total').encode(rec.getEncoding())

digits = [font.getBestCmap()[i] for i in range(48, 58)]
em = font['head'].unitsPerEm
assert em % 250 == 0
step = em // 250
advance = int(em * .65)
for glyph in digits:
    _, bearing = font['hmtx'][glyph]
    font['hmtx'][glyph] = (advance, bearing)

# Each decimal place adds to the very last glyph. Split large adjustments to
# stay within the signed 16-bit range of a single OpenType position record.
rules = ['@D = [' + ' '.join(digits) + '];', 'feature kern {']
for place in range(5):
    chunks = 24 if place == 4 else 3 if place == 3 else 1
    for part in range(chunks):
        rules += [f'lookup N{place}_{part} {{', "ignore pos @D' @D;"]
        for n, name in enumerate(digits):
            value = n * 10**place * step - advance + (0 if place else 4 * em)
            shift = (value + part) // chunks
            match = name if not place else name + ' @D' * place
            rules.append(f"pos {match}' <0 0 {shift} 0>;")
        rules.append(f'}} N{place}_{part};')
rules.append('} kern;')
addOpenTypeFeaturesFromString(font, '\n'.join(rules))
font.flavor = 'woff'
out = BytesIO()
font.save(out)
(root / 'public/nagi-total.woff').write_bytes(out.getvalue())
