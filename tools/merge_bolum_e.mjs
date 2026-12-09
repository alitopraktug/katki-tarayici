// data/ek2/bolum_e_sayfalar/*.json -> data/ek2/ek2_bolum_e.json
// Kurallar: QS sınırsız değildir (limit=null, qs=true); okunamayan değer tahmin edilmez (limit=null, ham değer saklanır, kontrol işareti).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'data/ek2/bolum_e_sayfalar');

const FOOT = /^\(\d+\*?\)\s*:/;
const HEADER =/Kategori|E-kodu|Maksimum miktar|Sınırlamalar/i;
const CAT = /^(\d{2}(?:\.\d{1,2}){0,3})\.?\s*(.*)$/;

function parseLimit(raw) {
  // Yalnızca biçimsel OCR gürültüsü temizlenir (|, tire, sondaki nokta); rakam değiştirilmez.
  const s = (raw || '').replace(/[|—–]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  if (!s) return { maks_limit: null, qs: false, limit_durumu: 'bos' };
  if (/^[qgo]?ua\S{2,6}\s*sat\S{1,3}$/i.test(s)) return { maks_limit: null, qs: true, limit_durumu: 'qs' };
  let m;
  if ((m = s.match(/^(\d{1,3}(?:[ .]\d{3})+)$/))) return { maks_limit: +m[1].replace(/[ .]/g, ''), qs: false, limit_durumu: 'sayi' };
  if ((m = s.match(/^(\d+)(?:,(\d+))?$/))) return { maks_limit: +(m[1] + (m[2] ? '.' + m[2] : '')), qs: false, limit_durumu: 'sayi' };
  return { maks_limit: null, qs: false, limit_durumu: 'kontrol_gerekli' };
}
const dipnotlar = s => [...(s || "").matchAll(/\d+/g)].map(m => +m[0]);

// Referans listeler: Bölüm B (E-kodları) ve Bölüm D (kategoriler)
const B = JSON.parse(fs.readFileSync(path.join(root, 'data/ek2/ek2_bolum_b.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(path.join(root, 'data/ek2/ek2_bolum_d.json'), 'utf8'));
const bNum = new Set(B.kayitlar.map(k => (k.e_kodu.match(/\d{3,4}/) || [])[0]));
const normKod = s => (s || '').replace(/\s/g, '').toLowerCase();
const bFull = new Set(B.kayitlar.map(k => normKod(k.e_kodu)));
const bAd = new Map(B.kayitlar.map(k => [normKod(k.e_kodu), k.resmi_ad_tr]));
const dSet = new Set(D.kategoriler.map(k => k.no));
function ekodKontrol(e) {
  const t = (e || '').trim();
  if (/^Grup\s+[IVX]+$/i.test(t)) return 'gecerli';
  if ((t.match(/E\s?\d/g) || []).length > 1 || (/Grup/i.test(t) && /E\s?\d/.test(t))) return 'birden_fazla_kod';
  // Harf aralığı (E 150a-d) ana kodun alt türleridir
  const lr = t.match(/^E\s?(\d{3,4})[a-z]\s?-\s?[a-z]$/);
  if (lr) return bNum.has(lr[1]) ? 'gecerli' : 'listede_yok';
  const m = t.match(/^E\s?(\d{3,4})([a-z]?(?:\((?:i|ii|iii|iv|v|vi)\))?)(?:\s?[-–]\s?(\d{3,4})([a-z]?))?$/);
  if (!m) return 'bicim_bozuk';
  if (m[3]) return bNum.has(m[1]) && bNum.has(m[3]) ? 'gecerli' : 'listede_yok';
  if (bFull.has(('E' + m[1] + m[2]).toLowerCase())) return 'gecerli';
  return bNum.has(m[1]) ? 'gecerli_kok' : 'listede_yok';
}
const kayitlar = [], kategoriler = [], sorunlu = [], dipnotMetin = [];
let kat = null;
const files = fs.readdirSync(dir).filter(f => /^p\d{3}\.json$/.test(f)).sort();
for (const f of files) {
  const pg = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  dipnotMetin.push(...pg.tablo_alti.map(t => ({ sayfa: pg.sayfa, metin: t })));
  if (pg.sutun_sayisi !== 6) { sorunlu.push({ sayfa: pg.sayfa, neden: `sutun_sayisi=${pg.sutun_sayisi}` }); }
  for (const r of pg.satirlar) {
    const h = r.hucreler;
    if (h.some(c => HEADER.test(c)) && /E-kodu|Adı/.test(h.join(' '))) continue;
    if (pg.sutun_sayisi !== 6) continue;
    const hm = r.hucreler_ham || h;
    const all = hm.filter(Boolean).join(' ').trim();
    // Dipnot açıklaması satırı: "(1): ..." veya OCR bozulmuş "(DD: ..." biçimi, limit sütunu boş
    if (FOOT.test(all) || (/^\(\S{1,4}\)?\s*:/.test(all) && !h[3])) { dipnotMetin.push({ sayfa: pg.sayfa, metin: all }); continue; }
    const [c0, ekod, , limit] = h;
    const [, , ad, , dip, kisit] = hm;
    if (!c0 && !ekod && !ad && !limit && !dip && kisit && kayitlar.length) { const p = kayitlar[kayitlar.length-1]; p.kisitlar_istisnalar = [p.kisitlar_istisnalar, kisit].filter(Boolean).join(' '); p.kontrol_nedeni ||= 'satir_devami_birlestirildi'; continue; }
    const cm = c0.match(CAT);
    if (c0 && cm) {
      kat = { no: cm[1].replace(/^(\d)(?=\.|$)/, '0$1'), ad: [cm[2], ekod, ad, limit, dip, kisit].filter(Boolean).join(' ').trim(), sayfa: pg.sayfa };
      kategoriler.push(kat);
      if (!/^(E\s?\d|Grup)/i.test(ekod)) continue; // sadece başlık satırı
    }
    if (!ekod && !ad) continue;
    let L = parseLimit(limit);
    if (L.limit_durumu !== "sayi" && L.limit_durumu !== "qs") { const L2 = parseLimit(hm[3]); if (L2.limit_durumu === "qs" || L2.limit_durumu === "sayi") L = { ...L2, limit_kaynagi: "tsv_ham" }; }
    const rec = {
      gida_kategorisi_no: kat?.no ?? null,
      e_kodu: ekod.replace(/^E(\d)/, 'E $1'),
      ad: bAd.get(normKod(ekod)) || ad,
      ad_kaynagi: bAd.has(normKod(ekod)) ? 'bolum_b_resmi_liste' : 'ocr_bolum_e',
      ad_ocr: ad,
      ...L,
      maks_limit_ham: limit,
      birim: L.limit_durumu === 'sayi' ? 'mg/l veya mg/kg (aksi belirtilmedikçe)' : null,
      dipnotlar: dipnotlar(dip),
      kisitlar_istisnalar: kisit || null,
      kaynak: { dosya: 'RG_20231013M1-1-1_ekler.pdf', sayfa: pg.sayfa },
      ocr_min_guven: Math.min(...r.min_guven.filter(v => v != null)),
      dogrulama: 'ocr_kontrol_bekliyor'
    };
    rec.e_kodu_kontrol = ekodKontrol(rec.e_kodu);
    rec.kategori_kontrol = rec.gida_kategorisi_no && dSet.has(rec.gida_kategorisi_no) ? 'bolum_d_de_var' : 'bolum_d_de_yok';
    const neden = [];
    if (!['gecerli', 'gecerli_kok'].includes(rec.e_kodu_kontrol)) neden.push('e_kodu_' + rec.e_kodu_kontrol);
    if (L.limit_durumu === 'kontrol_gerekli') neden.push('limit_okunamadi');
    if (L.limit_durumu === 'bos' && !/^Grup/i.test(ekod)) neden.push('limit_bos');
    if (rec.kategori_kontrol === 'bolum_d_de_yok') neden.push('kategori_bolum_d_de_yok');
    // Dipnot: iki bağımsız okuma (TSV ve karakter listeli hücre okuması) farklıysa işaretle
    if (r.dipnot_wl != null) {
      const a = dipnotlar(dip).join(','), b = dipnotlar(r.dipnot_wl).join(',');
      rec.dipnot_ikinci_okuma = b;
      if (a !== b) neden.push('dipnot_iki_okuma_farkli');
    }
    if (neden.length) rec.kontrol_nedeni = neden.join(',');
    kayitlar.push(rec);
  }
}
const out = {
  kaynak: 'TGK Gıda Katkı Maddeleri Yönetmeliği EK-II Bölüm E (RG 13.10.2023, 32338 Mük.), sayfa 55-313; çizgi tespiti + Tesseract 5.4 tur TSV',
  uyari: 'OCR çıktısıdır, üretimde kullanılmaz. QS sınırsız değildir. Ürün içindeki gerçek miktar bilinmeden limit aşımı hükmü verilmez.',
  ozet: {
    kayit: kayitlar.length,
    kategori: kategoriler.length,
    qs: kayitlar.filter(k => k.qs).length,
    sayisal_limit: kayitlar.filter(k => k.limit_durumu === 'sayi').length,
    kontrol_gereken: kayitlar.filter(k => k.kontrol_nedeni).length,
    sorunlu_sayfa: sorunlu.length
  },
  kategoriler, kayitlar, sorunlu_sayfalar: sorunlu, tablo_alti_metinler: dipnotMetin
};
fs.writeFileSync(path.join(root, 'data/ek2/ek2_bolum_e.json'), JSON.stringify(out, null, 1), 'utf8');
console.log(out.ozet);
