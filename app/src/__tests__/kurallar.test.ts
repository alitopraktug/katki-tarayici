// Kırmızı çizgileri kilitleyen testler (docs/PROJE_PLANI_6_GUN.md §2).
// Bir test kırılırsa: kodu kurala uydurun, testi gevşetmeyin.
import { describe, expect, test } from '@jest/globals';
import db from '../data/katki_db.json';
import { analyze, DB_UYARI } from '../lib/analyze';
import { barkodGecerli, extractECodes } from '../lib/off';
import { kodlariBirlestir, kodNormallestir, veriKaynagiMetni, etiketSonucu } from '../lib/akis';
import { alerjenKontrol, ALERJENLER, Profil } from '../lib/profiles';
import type { OffProduct } from '../lib/off';

const TUM_KODLAR = Object.keys((db as any).kodlar);
const metinler = (kod: string) => { const r = analyze(kod); return [r.etiket, ...r.nedenler].join(' ').toLocaleLowerCase('tr'); };

describe('Kural 4 – tahmin yok: bilinmeyen kod asla yeşil değil', () => {
  test.each(['E9999', 'E000', 'E1', 'XYZ', ''])('%s → gri', kod => {
    const r = analyze(kod);
    expect(r.renk).toBe('gri');
    expect(r.bulundu).toBe(false);
  });

  test('yeşil olan her kodun TGK kaynağı ve izin listesi var', () => {
    for (const k of TUM_KODLAR) {
      const r = analyze(k);
      if (r.renk === 'yesil') {
        expect(r.kaynaklar.length).toBeGreaterThan(0);
        expect(r.nedenler.join(' ')).toMatch(/Türk Gıda Kodeksi/);
      }
    }
  });
});

describe('Kural 3 – QS "sınırsız" değildir', () => {
  test('hiçbir kodun çıktısında "sınırsız" geçmez', () => {
    for (const k of TUM_KODLAR) expect(metinler(k)).not.toMatch(/sınırsız|limitsiz|unlimited/);
  });
  test('veritabanı uyarısında da geçmez', () => {
    expect(DB_UYARI.toLocaleLowerCase('tr')).not.toMatch(/sınırsız/);
  });
});

describe('Kural 5 – miktar bilinmeden limit aşımı hükmü yok', () => {
  test('hiçbir çıktı "limit aşıldı / aşıyor" demez', () => {
    for (const k of TUM_KODLAR) expect(metinler(k)).not.toMatch(/limit(i)? aş(ıl|ıyor|tı)|limitin üzerinde|fazla miktarda içeriyor/);
  });
});

describe('Kural 6 – "uzman onaylı" ifadesi yok', () => {
  test('veritabanı ve çıktılarda geçmez', () => {
    expect(JSON.stringify(db).toLocaleLowerCase('tr')).not.toMatch(/uzman onayl/);
  });
});

describe('Kural 2 – yasal durum, sağlık ve helal ayrı', () => {
  test('yasak katkı kırmızı ve kaynaklı (E171)', () => {
    const r = analyze('E171');
    expect(r.renk).toBe('kirmizi');
    expect(r.kaynaklar.length).toBeGreaterThan(0);
  });
  test('EK-V renklendiricileri turuncu, "yasak" denmez', () => {
    for (const k of ['E102', 'E104', 'E110', 'E122', 'E124', 'E129']) {
      const r = analyze(k);
      expect(r.renk).toBe('turuncu');
      expect(r.nedenler.join(' ')).toMatch(/yasak olduğu anlamına gelmez/);
    }
  });
  test('yeşil "sağlıklı" anlamına gelmez uyarısı taşır', () => {
    const yesil = TUM_KODLAR.map(analyze).find(r => r.renk === 'yesil')!;
    expect(yesil.nedenler.join(' ')).toMatch(/sağlıklı ürün garantisi değildir/);
  });
});

describe('E-kodu ayrıştırma', () => {
  test.each([
    ['Asitlik düzenleyici (E 330)', ['E330']],
    ['E-330, e471', ['E330', 'E471']],
    ['renklendirici E160a(ii)', ['E160A(II)']],
    ['E 1422 modifiye nişasta', ['E1422']],
    ['E330 ve yine E330', ['E330']],
    ['Vitamin E içerir', []],
    ['ENERJİ 330 kcal', []],
  ])('%s', (metin, beklenen) => {
    expect(extractECodes(metin)).toEqual(beklenen);
  });
  test('boş / null', () => {
    expect(extractECodes(null)).toEqual([]);
    expect(extractECodes('')).toEqual([]);
  });
  test('normalleştirme: boşluk ve tire silinir, "s" harfi silinmez', () => {
    expect(kodNormallestir('e 330')).toBe('E330');
    expect(kodNormallestir('E-160a(ii)')).toBe('E160A(II)');
    expect(kodlariBirlestir(['E330', 'e 330'], ['E471'])).toEqual(['E330', 'E471']);
  });
});

describe('Barkod doğrulama', () => {
  test.each([['3017620422003', true], ['12345678', true], ['123', false], ['abc12345678', false], ['', false]])('%s → %s', (b, ok) => {
    expect(barkodGecerli(b as string)).toBe(ok);
  });
});

const urun = (o: Partial<OffProduct> = {}): OffProduct => ({
  barkod: '1', ad: 'Test', marka: null, icindekiler: null, katkiKodlari: [], alerjenTag: [], izTag: [], kategoriTag: [], kaynakUrl: 'x', ...o,
});
const profil = (alerjenler: string[]): Profil => ({ id: '1', ad: 'Elif', alerjenler, ek5Uyari: false });

describe('Alerjenler', () => {
  const sut = ALERJENLER.find(a => /süt/i.test(a.ad))!;
  const sulfit = ALERJENLER.find(a => (a.e_kodlari || []).length > 0)!;

  test('14 alerjen listesi tam', () => expect(ALERJENLER).toHaveLength(14));

  test('OFF alerjen etiketi → içerir', () => {
    const e = alerjenKontrol(urun({ alerjenTag: [sut.off[0]] }), [], [profil([sut.id])]);
    expect(e).toHaveLength(1);
    expect(e[0].tur).toBe('icerir');
  });
  test('sadece iz → iz', () => {
    const e = alerjenKontrol(urun({ izTag: [sut.off[0]] }), [], [profil([sut.id])]);
    expect(e[0].tur).toBe('iz');
  });
  test('sülfit katkı kodu → uyarı, "doğrulanmadı" notuyla', () => {
    const e = alerjenKontrol(urun(), [sulfit.e_kodlari![0]], [profil([sulfit.id])]);
    expect(e[0].tur).toBe('katki_kodu');
    expect(e[0].kanit).toMatch(/doğrulanmadı/);
  });
  test('ürün yoksa eşleşme üretilmez (güvenli denmez)', () => {
    expect(alerjenKontrol(null, [], [profil([sut.id])])).toEqual([]);
  });
  test('profil alerjeni yoksa uyarı yok', () => {
    expect(alerjenKontrol(urun({ alerjenTag: [sut.off[0]] }), [], [profil([])])).toEqual([]);
  });
});

describe('Kaynak metni ve etiket akışı', () => {
  test('ürün yok / tag var / metinden', () => {
    expect(veriKaynagiMetni(null, 0)).toMatch(/bulunamadı/);
    expect(veriKaynagiMetni(urun(), 2)).toMatch(/Open Food Facts/);
    expect(veriKaynagiMetni(urun(), 0)).toMatch(/içindekiler metninden/);
  });
  test('etiketten okunan kodlar birleşir ve analiz edilir', () => {
    const s = etiketSonucu({ okunabildi: true, icindekiler_metni: 'şeker, E 330, E471', e_kodlari: ['E330', 'E 102'], vurgulu_alerjenler: [], iz_uyarisi: null, belirsiz_kisimlar: [] } as any, null, 'k');
    expect(s.katkilar.map(k => k.kod.replace(/\s/g, '')).sort()).toEqual(['E102', 'E330', 'E471']);
    expect(s.barkod).toBe('Etiket fotoğrafı');
  });
});
