// Uygulamanın kullandığı tek veri dosyasını üretir: app/src/data/katki_db.json
// Kaynaklar: Bölüm B (kodlar/adlar), Bölüm E (izinler), Bölüm D (kategoriler), EK-V, EK-VI,
// data/katki_maddeleri.json (sağlık bilgisi, 36 kod).
// Yasal / sağlık / helal ayrı alanlardır. OCR verisi "dogrulanmamis" bayrağıyla taşınır.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const B = J('data/ek2/ek2_bolum_b.json'), E = J('data/ek2/ek2_bolum_e.json'), D = J('data/ek2/ek2_bolum_d.json');
const EK5 = J('data/ek2/ek5_renklendirici_uyarilari.json'), EK6 = J('data/ek2/ek6_turkiye_yasaklari.json');
const EK6E = J('data/ek2/ek6_off_kategori_eslesme.json');
const SAG = J('data/katki_maddeleri.json');

const norm = s => (s || '').replace(/\s/g, '').toUpperCase();          // "E 160b(ii)" -> "E160B(II)"
const numOf = s => +((s || '').match(/\d{3,4}/) || [0])[0];

const kodlar = {};
for (const k of B.kayitlar) {
  kodlar[norm(k.e_kodu)] = {
    e_kodu: k.e_kodu, ad: k.resmi_ad_tr, sinif: k.kategori?.ad || null,
    yasal: { turkiye: 'listede', ek5_uyari: false, izinler: [] },
    saglik: null, helal: 'degerlendirilmedi',
    kaynak: { dosya: 'RG_20231013M1-1-1_ekler.pdf', sayfa: k.kaynak.sayfa, bolum: 'EK-II B' },
    dogrulama: k.dogrulama
  };
}
// Bölüm E izinleri: tekli kod veya aralık (E 200-213 -> aralıktaki tüm B kodlarına)
const katAd = new Map(D.kategoriler.map(k => [k.no, k.ad]));
for (const r of E.kayitlar) {
  const izin = {
    kategori: r.gida_kategorisi_no, kategori_ad: katAd.get(r.gida_kategorisi_no) || null,
    satir_kodu: r.e_kodu, maks_limit: r.maks_limit, qs: r.qs, birim: r.birim,
    dipnotlar: r.dipnotlar, kisit: r.kisitlar_istisnalar, sayfa: r.kaynak.sayfa,
    dogrulanmamis: true, kontrol: r.kontrol_nedeni || null
  };
  const m = (r.e_kodu || '').match(/^E\s?(\d{3,4})[a-z]?\s?[-–]\s?(\d{3,4})/i);
  const lr = (r.e_kodu || '').match(/^E\s?(\d{3,4})[a-z]\s?-\s?[a-z]$/i);
  let hedef = [];
  if (lr) hedef = Object.keys(kodlar).filter(k => numOf(k) === +lr[1]);
  else if (m) hedef = Object.keys(kodlar).filter(k => numOf(k) >= +m[1] && numOf(k) <= +m[2]);
  else if (kodlar[norm(r.e_kodu)]) hedef = [norm(r.e_kodu)];
  else hedef = Object.keys(kodlar).filter(k => numOf(k) === numOf(r.e_kodu) && numOf(k) > 0);
  for (const h of hedef) kodlar[h].yasal.izinler.push(izin);
}
// EK-V
for (const r of EK5.renklendiriciler) if (kodlar[norm(r.e_kodu)]) kodlar[norm(r.e_kodu)].yasal.ek5_uyari = true;
// Sağlık bilgisi (yalnızca kaynaklı 36 kod)
for (const g of SAG.gruplar) for (const k of g.kodlar) {
  const key = norm(k.e_kodu);
  const hedef = kodlar[key] || (kodlar[key] = { e_kodu: k.e_kodu, ad: k.turkce_ad, sinif: null, yasal: { turkiye: 'kaynak_yok', ek5_uyari: false, izinler: [] }, helal: 'degerlendirilmedi', dogrulama: 'bolum_b_de_bulunamadi' });
  hedef.saglik = { grup: g.id, kanit_duzeyi: g.saglik?.deger, aciklama: g.saglik?.aciklama, kaynaklar: g.saglik?.kaynaklar || [], uyarilar: g.uyarilar };
  hedef.yasal_ozel = g.yasal; // E171 yasağı vb.
}
const db = {
  surum: new Date().toISOString().slice(0, 10),
  uyari: 'Mevzuat verisi Resmi Gazete taramasından OCR ile çıkarılmıştır; izin satırları doğrulanmamıştır. Uzman kontrolü yapılmamıştır.',
  renk_sistemi: SAG.renk_sistemi,
  kodlar,
  ek5: { etiket_bilgisi: EK5.etiket_bilgisi, istisnalar: EK5.istisnalar, kaynak: EK5.kaynak },
  ek6: EK6.yasaklar,
  ek6_kaynak: EK6.kaynak,
  // Yalnızca Ali'nin onayladığı eşleşmeler uygulamaya girer.
  ek6_eslesme: EK6E.eslesmeler.filter(e => e.onayli === true).map(({ gida, off, haric }) => ({ gida, off, haric })),
  kaynaklar: SAG.genel_kaynaklar
};
const out = path.join(root, 'app/src/data/katki_db.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(db), 'utf8');
const n = Object.values(kodlar);
console.log('kod', n.length, 'izinli', n.filter(k => k.yasal.izinler.length).length, 'saglik', n.filter(k => k.saglik).length, 'boyut KB', Math.round(fs.statSync(out).size / 1024));
