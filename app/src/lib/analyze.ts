// Katkı kodlarını bilgi tabanıyla eşleştirir ve renk/etiket üretir.
// İlke: yasal durum, sağlık bilgisi ve helal ayrı gösterilir; ürün içindeki miktar bilinmediği için limit hükmü verilmez.
import db from '../data/katki_db.json';

export type Renk = 'kirmizi' | 'turuncu' | 'mavi' | 'yesil' | 'gri';

export type Izin = {
  kategori: string | null; kategori_ad: string | null; satir_kodu: string;
  maks_limit: number | null; qs: boolean; birim: string | null;
  dipnotlar: number[]; kisit: string | null; sayfa: number; dogrulanmamis: boolean; kontrol: string | null;
};

export type KatkiSonuc = {
  kod: string;
  ad: string | null;
  sinif: string | null;
  renk: Renk;
  etiket: string;
  nedenler: string[];
  kaynaklar: { ad: string; url?: string }[];
  izinler: Izin[];
  saglik: any | null;
  bulundu: boolean;
};

type Kayit = {
  e_kodu: string; ad: string; sinif: string | null;
  yasal: { turkiye: string; ek5_uyari: boolean; izinler: Izin[] };
  yasal_ozel?: any; saglik?: any; kaynak?: { sayfa: number };
};
const KODLAR = (db as any).kodlar as Record<string, Kayit>;
const RG_EKLER = 'https://www.resmigazete.gov.tr/eskiler/2023/10/20231013M1-1-1.pdf';

function bul(kod: string): Kayit | undefined {
  const k = kod.replace(/\s/g, '').toUpperCase();
  if (KODLAR[k]) return KODLAR[k];
  // "E160A" gibi alt tür bulunamazsa kök kodu dene (E160A -> yok -> E160)
  const kok = k.match(/^E\d{3,4}/)?.[0];
  if (kok && KODLAR[kok]) return KODLAR[kok];
  // "E160B" -> "E160B(I)" gibi tek alt tür varsa onu kullan
  const aday = Object.keys(KODLAR).filter(x => x.startsWith(k));
  return aday.length === 1 ? KODLAR[aday[0]] : undefined;
}

export function analyze(kod: string): KatkiSonuc {
  const r = bul(kod);
  if (!r) {
    return { kod, ad: null, sinif: null, renk: 'gri', etiket: 'Bilgi yetersiz', nedenler: ['Bu kod bilgi tabanımızda bulunamadı.'], kaynaklar: [], izinler: [], saglik: null, bulundu: false };
  }
  const nedenler: string[] = [];
  const kaynaklar: { ad: string; url?: string }[] = [];
  let renk: Renk = 'gri';
  let etiket = 'Bilgi yetersiz';

  if (r.yasal?.turkiye === 'listede') {
    renk = 'yesil'; etiket = 'Mevzuatta izinli (koşullu)';
    nedenler.push(`Türk Gıda Kodeksi izinli katkı listesinde (EK-II Bölüm B, s.${r.kaynak?.sayfa}). İzin, gıda kategorisine ve miktara bağlıdır; sağlıklı ürün garantisi değildir.`);
    kaynaklar.push({ ad: 'TGK Gıda Katkı Maddeleri Yönetmeliği ekleri (RG 13.10.2023)', url: RG_EKLER });
  }
  if (r.yasal_ozel?.turkiye_durumu === 'yasak') {
    renk = 'kirmizi'; etiket = 'Türkiye\'de gıdada yasak';
    nedenler.push(`Türkiye'de gıdada kullanımı yasak. Üretim yasağı: ${r.yasal_ozel.uretim_yasagi_baslangici}. ${r.yasal_ozel.gecis_hukmu ?? ''}`);
    if (r.yasal_ozel.kaynak) kaynaklar.push({ ad: 'Resmî Gazete 13.10.2023 (32338 Mük.)', url: r.yasal_ozel.kaynak });
  }
  if (r.yasal?.ek5_uyari && renk !== 'kirmizi') {
    renk = 'turuncu'; etiket = 'Özel dikkat: çocuk uyarısı';
    nedenler.push('Etikette zorunlu uyarı: "çocukların aktivite ve dikkatleri üzerine olumsuz etkileri bulunabilir" (EK-V). Bu, yasak olduğu anlamına gelmez.');
  }
  const s = r.saglik;
  if (s) {
    if (s.aciklama) nedenler.push(s.aciklama);
    for (const u of s.kaynaklar || []) kaynaklar.push({ ad: 'Sağlık değerlendirmesi kaynağı', url: u });
    if (renk === 'yesil') {
      if (s.kanit_duzeyi === 'bilgilendirme') { renk = 'mavi'; etiket = 'Bilgilendirme'; }
      else if (s.kanit_duzeyi === 'kanitlanmis_risk' || s.kanit_duzeyi === 'arastiriliyor') { renk = 'turuncu'; etiket = s.kanit_duzeyi === 'arastiriliyor' ? 'Özel dikkat: araştırılıyor' : 'Özel dikkat'; }
    }
  }
  return { kod: r.e_kodu, ad: r.ad, sinif: r.sinif, renk, etiket, nedenler, kaynaklar, izinler: r.yasal?.izinler || [], saglik: s || null, bulundu: true };
}

export const RENK: Record<Renk, { bg: string; fg: string; ad: string }> = {
  kirmizi: { bg: '#FDE2E1', fg: '#B42318', ad: 'Yasak / kritik' },
  turuncu: { bg: '#FEF0C7', fg: '#B54708', ad: 'Özel dikkat' },
  mavi: { bg: '#E0F2FE', fg: '#026AA2', ad: 'Bilgilendirme' },
  yesil: { bg: '#DCFAE6', fg: '#067647', ad: 'Mevzuatta izinli' },
  gri: { bg: '#F2F4F7', fg: '#475467', ad: 'Bilgi yetersiz' },
};

export const DB_UYARI: string = (db as any).uyari;
