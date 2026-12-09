// Etiket okuma doğruluğu: data/etiket_test/foto/* -> worker -> beklenen.json ile karşılaştırma.
// Kullanım: worker çalışırken (npx wrangler dev)  node tools/etiket_olc.mjs [http://localhost:8787/etiket]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL_ = process.argv[2] || 'http://localhost:8787/etiket';
const dir = path.join(root, 'data/etiket_test');
const B = JSON.parse(fs.readFileSync(path.join(dir, 'beklenen.json'), 'utf8')).urunler;
const nk = k => k.replace(/[\s-]/g, '').toUpperCase();
const na = s => s.toLocaleLowerCase('tr').trim();
let TP = 0, FP = 0, FN = 0, aTP = 0, aFN = 0, okunamayan = 0; const satirlar = [];
for (const b of B) {
  const f = path.join(dir, 'foto', b.dosya);
  if (!fs.existsSync(f)) { console.log('YOK:', b.dosya); continue; }
  const t0 = Date.now();
  const r = await fetch(URL_, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: fs.readFileSync(f).toString('base64') }) });
  const j = await r.json(); const sure = Date.now() - t0;
  if (!r.ok || !j.okunabildi) { okunamayan++; satirlar.push({ dosya: b.dosya, hata: j.hata || 'okunamadi' }); continue; }
  const bek = new Set(b.e_kodlari.map(nk)), ok = new Set(j.e_kodlari.map(nk));
  const tp = [...ok].filter(k => bek.has(k)), fp = [...ok].filter(k => !bek.has(k)), fn = [...bek].filter(k => !ok.has(k));
  TP += tp.length; FP += fp.length; FN += fn.length;
  const okA = j.vurgulu_alerjenler.map(na).join(' | ');
  const aBul = b.alerjenler.filter(a => okA.includes(na(a))), aKac = b.alerjenler.filter(a => !okA.includes(na(a)));
  aTP += aBul.length; aFN += aKac.length;
  satirlar.push({ dosya: b.dosya, sure_ms: sure, fazla_kod: fp, kacan_kod: fn, kacan_alerjen: aKac, belirsiz: j.belirsiz_kisimlar, okunan_metin: j.icindekiler_metni });
}
const oz = { tarih: new Date().toISOString(), foto: B.length, okunamayan,
  e_kodu_kesinlik: TP + FP ? +(TP / (TP + FP)).toFixed(3) : null, e_kodu_duyarlilik: TP + FN ? +(TP / (TP + FN)).toFixed(3) : null,
  uydurulan_kod: FP, kacan_kod: FN, alerjen_yakalama: aTP + aFN ? +(aTP / (aTP + aFN)).toFixed(3) : null };
const out = path.join(dir, `sonuc_${oz.tarih.slice(0, 10)}.json`);
fs.writeFileSync(out, JSON.stringify({ ozet: oz, satirlar }, null, 2));
console.log(oz); console.log('Ayrıntı:', out);
