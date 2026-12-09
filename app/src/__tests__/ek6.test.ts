import { describe, expect, test } from '@jest/globals';
import db from '../data/katki_db.json';
import { aralikta, ek6Kontrol } from '../lib/ek6';

// Testler onay durumundan bağımsız çalışsın diye eşleşmeler burada açıkça veriliyor.
const ES = [
  { gida: 'Sucuk', off: ['en:sujuk'], haric: [] },
  { gida: 'Tahin', off: ['en:tahini'], haric: [] },
  { gida: 'Pastırma', off: ['en:pastirma'], haric: [] },
  { gida: 'Peynir helvası, saray helvası, çekme helva, tahin helvası, yaz helvası ve benzeri ürünler', off: ['en:halva'], haric: [] },
  { gida: 'Çiğ köfte ve etsiz çiğ köfte ve mezeler (haydari, arnavut ciğeri, bakla fava, şakşuka, humus ve benzeri)', off: ['en:hummus'], haric: ['en:hummus-mixes'] },
];

describe('onay kuralı', () => {
  test('uygulama veritabanına yalnızca onaylı eşleşmeler girer', () => {
    const kaynak = require('../../../data/ek2/ek6_off_kategori_eslesme.json');
    const onayli = kaynak.eslesmeler.filter((e: any) => e.onayli === true).map((e: any) => e.gida);
    expect((db as any).ek6_eslesme.map((e: any) => e.gida)).toEqual(onayli);
  });
  test('varsayılan (onaylı liste) ile eşleşme yoksa sonuç null', () => {
    if ((db as any).ek6_eslesme.length === 0) expect(ek6Kontrol(['en:sujuk'], ['E621'])).toBeNull();
  });
});

describe('aralık', () => {
  test.each([['E621', 'E 620-625', true], ['E626', 'E 620-625', false], ['E250', 'E 249-250', true], ['E251', 'E 249-250', false], ['E160A', 'E 160-161', true]])('%s %s → %s', (k, a, b) => {
    expect(aralikta(k as string, a as string)).toBe(b);
  });
});

describe('EK-VI kontrolü', () => {
  test('sucukta glutamat ve renklendirici uyarılır, izinli koruyucu uyarılmaz', () => {
    const r = ek6Kontrol(['en:meats', 'en:sujuk'], ['E621', 'E 120', 'E250'], ES)!;
    expect(r.gida).toBe('Sucuk');
    expect(r.bulgular.map(b => b.kod).sort()).toEqual(['E120', 'E621']);
  });
  test('sucukta emülgatör sınıfı "değerlendirilemedi" olarak açıkça söylenir', () => {
    expect(ek6Kontrol(['en:sujuk'], ['E471'], ES)!.degerlendirilemeyen).toContain('Emülgatörler');
  });
  test('tahinde her katkı uyarılır', () => {
    expect(ek6Kontrol(['en:tahini'], ['E330', 'E202'], ES)!.bulgular).toHaveLength(2);
  });
  test('humusta sitrik asit (E330) istisnadır', () => {
    const r = ek6Kontrol(['en:hummus'], ['E330', 'E202'], ES)!;
    expect(r.bulgular.map(b => b.kod)).toEqual(['E202']);
  });
  test('humus karışımı (toz) hariç tutulur', () => {
    expect(ek6Kontrol(['en:hummus', 'en:hummus-mixes'], ['E202'], ES)).toBeNull();
  });
  test('helvada yalnız renklendirici yasak', () => {
    const r = ek6Kontrol(['en:halva'], ['E322', 'E102'], ES)!;
    expect(r.bulgular.map(b => b.kod)).toEqual(['E102']);
  });
  test('pastırmada renklendirici istisna notuyla gösterilir', () => {
    const r = ek6Kontrol(['en:pastirma'], ['E120'], ES)!;
    expect(r.bulgular[0].istisna).toMatch(/dış kaplama/);
  });
  test('katkısız sucuk: bulgu yok', () => {
    expect(ek6Kontrol(['en:sujuk'], [], ES)!.bulgular).toEqual([]);
  });
  test('eşleşmeyen kategori: null (tahmin yok)', () => {
    expect(ek6Kontrol(['en:chocolates'], ['E621'], ES)).toBeNull();
  });
});
