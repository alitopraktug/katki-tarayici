// Doğrulama örneklemi: belirtilen sayfaların çıkarılmış satırlarını düz metne yazar.
// Kullanım: node tools/make_sample.mjs cikti.txt 70 101 158 214 270
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out, ...pages] = process.argv.slice(2);
const d = JSON.parse(fs.readFileSync(path.join(root, 'data/ek2/ek2_bolum_e.json'), 'utf8'));
let all = '';
for (const p of pages.map(Number)) {
  const r = d.kayitlar.filter(k => k.kaynak.sayfa === p);
  all += `SAYFA ${p} (${r.length} satir)\nsira | kategori | e_kodu | ad | maks_limit | qs | dipnotlar | kisitlar | bizim_kontrol_isareti\n`;
  r.forEach((k, i) => all += [i + 1, k.gida_kategorisi_no, k.e_kodu, k.ad, k.maks_limit, k.qs ? 'QS' : '', k.dipnotlar.join(','), k.kisitlar_istisnalar || '', k.kontrol_nedeni || ''].join(' | ') + '\n');
  all += '\n';
}
fs.writeFileSync(path.resolve(out), all, 'utf8');
console.log('yazildi', out);
