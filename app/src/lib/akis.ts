// Ekranlardan bağımsız, test edilebilir iş mantığı.
import { extractECodes, fetchProduct, OffProduct } from './off';
import { analyze, KatkiSonuc } from './analyze';
import { EtiketOkuma } from './etiket';
import { ek6Kontrol, Ek6Sonuc } from './ek6';
import { AlerjenEslesme, alerjenKontrol, Profil } from './profiles';

export type Sonuc = {
  urun: OffProduct | null;
  barkod: string;
  katkilar: KatkiSonuc[];
  veriKaynagi: string;
  alerjen: AlerjenEslesme[];
  etiket?: EtiketOkuma;
  ek6?: Ek6Sonuc | null;
};

/** E-kodu yazımını tek biçime getirir: "e 330" → "E330", "E-160a(ii)" → "E160A(II)" (extractECodes ile aynı biçim). */
export function kodNormallestir(k: string): string {
  return k.replace(/[\s-]/g, "").toUpperCase();
}

/** Tekrarsız birleşim, ilk görülme sırası korunur. */
export function kodlariBirlestir(...listeler: string[][]): string[] {
  return [...new Set(listeler.flat().map(kodNormallestir))];
}

export function veriKaynagiMetni(urun: OffProduct | null, tagKodSayisi: number): string {
  if (!urun) return 'Ürün Open Food Facts veritabanında bulunamadı.';
  return tagKodSayisi
    ? 'Katkı listesi: Open Food Facts (topluluk verisi).'
    : 'Katkılar içindekiler metninden çıkarıldı (Open Food Facts).';
}

export async function barkodSonucu(barkod: string, profiller: Profil[]): Promise<Sonuc> {
  const urun = await fetchProduct(barkod);
  const tagKodlari = urun?.katkiKodlari ?? [];
  const kodlar = kodlariBirlestir(tagKodlari, extractECodes(urun?.icindekiler ?? null));
  return {
    urun, barkod,
    katkilar: kodlar.map(analyze),
    veriKaynagi: veriKaynagiMetni(urun, tagKodlari.length),
    alerjen: alerjenKontrol(urun, kodlar, profiller),
    ek6: urun ? ek6Kontrol(urun.kategoriTag, kodlar) : null,
  };
}

export function etiketSonucu(et: EtiketOkuma, barkod: string | null, kaynak: string): Sonuc {
  const kodlar = kodlariBirlestir(et.e_kodlari, extractECodes(et.icindekiler_metni));
  return { urun: null, barkod: barkod ?? 'Etiket fotoğrafı', katkilar: kodlar.map(analyze), veriKaynagi: kaynak, alerjen: [], etiket: et };
}
