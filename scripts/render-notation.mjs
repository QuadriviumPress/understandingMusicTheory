import fs from 'node:fs';
import path from 'node:path';
import { renderNotation } from './notation-engine.mjs';

const root = process.cwd();
const bravuraSource = fs.readFileSync(path.join(root, 'node_modules', 'vexflow', 'build', 'esm', 'src', 'fonts', 'bravura.js'), 'utf8');
const fullFont = process.env.QP_FULL_FONT === '1';
const coverage = fullFont ? null : new Set(fs.readFileSync('notation/coverage.txt', 'utf8'));
const bravuraDataUri = fullFont ? bravuraSource.match(/export const Bravura = '([^']+)'/)?.[1]
  : 'data:font/woff2;base64,' + fs.readFileSync('notation/qp-notation.woff2').toString('base64');
if (!bravuraDataUri) throw new Error('Unable to load VexFlow Bravura font.');
// Advance width and vertical extent of each SMuFL glyph in the Bravura font
// VexFlow embeds, in font units. VexFlow sizes clefs, noteheads, accidentals,
// and time signatures from these metrics, so they must match the real font.
const bravuraMetrics = JSON.parse(fs.readFileSync(path.join(root, 'notation', 'bravura-metrics.json'), 'utf8'));

function measureText(font, text) {
  const size = font.match(/([\d.]+)(pt|px)/);
  const px = size ? Number(size[1]) * (size[2] === 'pt' ? 4 / 3 : 1) : 16;
  const scale = px / bravuraMetrics.unitsPerEm;
  let width = 0;
  let ascent = 0;
  let descent = 0;
  for (const character of text) {
    const glyph = bravuraMetrics.glyphs[character.codePointAt(0).toString(16)];
    if (glyph) {
      width += glyph[0] * scale;
      ascent = Math.max(ascent, glyph[1] * scale);
      descent = Math.max(descent, -glyph[2] * scale);
    } else {
      // Plain text: an average sans-serif advance is close enough for layout.
      width += px * (/[\s.,:;'!|il]/.test(character) ? 0.3 : 0.56);
      ascent = Math.max(ascent, px * 0.72);
      descent = Math.max(descent, px * 0.2);
    }
  }
  return { width, actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent };
}

await renderNotation({
  style: `@font-face{font-family:Bravura;src:url(${bravuraDataUri}) format('woff2');}`,
  measureText,
  textDefaults: { stroke: 'none' },
  finalize(svg) {
    if (!fullFont) {
      for (const text of svg.querySelectorAll('text')) {
        for (const char of text.textContent) {
          if (!coverage.has(char)) throw new Error('Refresh notation subset for ' + char + ' (see README)');
        }
      }
      for (const node of [svg, ...svg.querySelectorAll('[font-family]')]) {
        node.setAttribute('font-family', node.getAttribute('font-family').replaceAll('Bravura', 'QPNotation'));
      }
      svg.querySelector('style').textContent = svg.querySelector('style').textContent.replace('Bravura', 'QPNotation');
    }
  },
});
