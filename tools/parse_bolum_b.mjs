// EK-II Bölüm B (tüm katkı maddelerinin listesi) OCR metnini JSON'a çevirir.
// Girdi: data/ocr/txt/p009..p024.txt  Çıktı: data/ek2/ek2_bolum_b.json
// Kurallar: tahmin yok; şüpheli satırlar ayrı listeye; her kayıt "ocr_kontrol_bekliyor".
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const txtDir = path.join(root, 'data/ocr/txt');
const FIRST = 9, LAST = 24;

const kayitlar = [], supheli = [];
let kategori = null;
const reE = /^[E£Eİ]\s?[İi]?\s?(\d{3,4})\s?([a-z]{0,1}(?:\s?\(?[ivx]+\)?)?)\s+(.+)$/;
for (let p = FIRST; p <= LAST; p++) {
  const f = path.join(txtDir, `p${String(p).padStart(3, '0')}.txt`);
  for (const raw of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const kat = line.match(/^(\d{1,2})\.\s+(.+)$/);
    if (kat) { kategori = { no: +kat[1], ad: kat[2] }; continue; }
    if (/^(BÖLÜM|TÜM KATKI|E\s?-\s?kodu)/i.test(line)) continue;
    const m = line.match(/^E\s?(\d{3,4})\s?([a-z]?)\s?(\(?[ivx]+\)?)?\s+(.+)$/);
    if (m) {
      const kod = `E ${m[1]}${m[2] || ''}${m[3] ? ' ' + m[3] : ''}`.trim();
      kayitlar.push({ e_kodu: kod, resmi_ad_tr: m[4], kategori, kaynak: { dosya: 'RG_20231013M1-1-1_ekler.pdf', sayfa: p }, dogrulama: 'ocr_kontrol_bekliyor' });
    } else if (/^[E£][^a-zçğıöşü]/.test(line) || /\d{3}/.test(line)) {
      supheli.push({ sayfa: p, satir: line, kategori });
    }
  }
}
const seen = {}; const ciftler = [];
for (const k of kayitlar) { if (seen[k.e_kodu] && seen[k.e_kodu] !== k.kategori?.no) ciftler.push(k.e_kodu); seen[k.e_kodu] = k.kategori?.no; }
const out = {
  kaynak: 'TGK Gıda Katkı Maddeleri Yönetmeliği EK-II Bölüm B (RG 13.10.2023, 32338 Mük.), OCR: Tesseract 5.4 tur, psm 6',
  sayfa_araligi: `${FIRST}-${LAST}`,
  uyari: 'OCR çıktısıdır. Üretime aktarılmadan önce sayfa görüntüsüyle karşılaştırılmalıdır.',
  kayit_sayisi: kayitlar.length,
  kategoriler_arasi_tekrar: ciftler,
  kayitlar,
  supheli_satirlar: supheli
};
fs.mkdirSync(path.join(root, 'data/ek2'), { recursive: true });
fs.writeFileSync(path.join(root, 'data/ek2/ek2_bolum_b.json'), JSON.stringify(out, null, 2), 'utf8');
console.log('kayit', kayitlar.length, 'supheli', supheli.length, 'tekrar', ciftler.length);
const byCat = {}; for (const k of kayitlar) byCat[k.kategori?.no + ' ' + k.kategori?.ad] = (byCat[k.kategori?.no + ' ' + k.kategori?.ad] || 0) + 1;
console.log(byCat);
