import * as mupdf from 'mupdf';
import fs from 'fs';
const [,, pdf, outDir, from, to, dpi='300'] = process.argv;
const doc = mupdf.Document.openDocument(fs.readFileSync(pdf), 'application/pdf');
const n = doc.countPages(); const a = +from || 1, b = Math.min(+to || n, n);
const s = (+dpi) / 72;
for (let i = a; i <= b; i++) {
  const pix = doc.loadPage(i - 1).toPixmap(mupdf.Matrix.scale(s, s), mupdf.ColorSpace.DeviceGray, false, true);
  fs.writeFileSync(`${outDir}/p${String(i).padStart(3,'0')}.png`, pix.asPNG());
}
console.log('pages', n, 'rendered', a, '-', b);
