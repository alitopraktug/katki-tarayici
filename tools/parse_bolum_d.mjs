// EK-II Bölüm D (gıda kategorileri) -> data/ek2/ek2_bolum_d.json
// Girdi: tablo okuyucu çıktısı data/ek2/bolum_d_sayfalar/pNNN.json (2 sütun: numara, ad)
// Üretmek için: OUT_DIR=data/ek2/bolum_d_sayfalar NEED_COLS=2 WL_COLS=0 node tools/parse_bolum_e.mjs 43 54
// Tek normalleştirme: tek haneli ana numaraya baştaki sıfır eklenir (1.4 -> 01.4); bu biçim Bölüm D'nin kendi yazımıdır.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'data/ek2/bolum_d_sayfalar');
const kategoriler = [], supheli = [];
for (const f of fs.readdirSync(dir).filter(f => /^p\d{3}\.json$/.test(f)).sort()) {
  const pg = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const r of pg.satirlar) {
    const [no, ad] = r.hucreler;
    if (/Kategori/i.test(no + ad) && /Adı|numarası/i.test(no + ad)) continue;
    const m = (no || '').match(/^(\d{1,2}(?:\.\d{1,2}){0,3})\.?$/);
    if (m) kategoriler.push({ no: m[1].replace(/^(\d)(?=\.|$)/, '0$1'), ad: (r.hucreler_ham?.[1] || ad || '').trim(), kaynak: { dosya: 'RG_20231013M1-1-1_ekler.pdf', sayfa: pg.sayfa }, dogrulama: 'ocr_kontrol_bekliyor' });
    else if (!no && ad && kategoriler.length) kategoriler[kategoriler.length - 1].ad += ' ' + ad;
    else supheli.push({ sayfa: pg.sayfa, hucreler: r.hucreler });
  }
}
const nos = kategoriler.map(k => k.no);
const tekrar = nos.filter((n, i) => nos.indexOf(n) !== i);
const out = { kaynak: 'TGK Gıda Katkı Maddeleri Yönetmeliği EK-II Bölüm D, s.43-54 (çizgi tespiti + OCR)', kayit_sayisi: kategoriler.length, tekrar, kategoriler, supheli_satirlar: supheli };
fs.writeFileSync(path.join(root, 'data/ek2/ek2_bolum_d.json'), JSON.stringify(out, null, 1), 'utf8');
console.log('kategori', kategoriler.length, 'tekrar', tekrar, 'supheli', supheli.length);
