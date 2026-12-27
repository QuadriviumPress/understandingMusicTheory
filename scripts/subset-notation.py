"""Run after rendering new glyphs with QP_FULL_FONT=1. Requires fonttools 4.61.1 and brotli 1.2.0."""
import base64
from io import BytesIO
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from fontTools import subset
from fontTools.ttLib import TTFont

source = Path('node_modules/vexflow/build/esm/src/fonts/bravura.js').read_text()
data = re.search(r'base64,([A-Za-z0-9+/=]+)', source)[1]
font = TTFont(BytesIO(base64.b64decode(data)), recalcTimestamp=False)
characters = sorted({char for svg in Path('images/notation').glob('*.svg')
                     for text in ET.parse(svg).iter('{http://www.w3.org/2000/svg}text')
                     for char in ''.join(text.itertext())})
options = subset.Options()
options.name_IDs = ['*']
subsetter = subset.Subsetter(options)
subsetter.populate(text=''.join(characters))
subsetter.subset(font)
for entry in font['name'].names:
    if entry.nameID in (1, 3, 4, 6, 16):
        entry.string = entry.toUnicode().replace('Bravura', 'QPNotation').encode(entry.getEncoding())
font.save('notation/qp-notation.woff2')
Path('notation/coverage.txt').write_text(''.join(characters))
