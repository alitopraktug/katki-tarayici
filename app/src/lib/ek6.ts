// EK-VI: Türkiye'de üretilen bazı geleneksel ürünlerde yasaklanan katkılar.
// Yalnızca proje sahibinin onayladığı OFF kategori eşleşmeleri kullanılır (katki_db.json → ek6_eslesme).
// Kural "Ülkemizde üretilen" ürünler içindir; üretim yeri bilinmediği için uyarı koşullu dille verilir.
import db from '../data/katki_db.json';

type YasakKalem = { tur: 'kod_araligi' | 'fonksiyonel_sinif' | 'tumu'; e_kodu?: string; ad?: string; istisna?: string };
type Ek6Kayit = { gida: string; yasak: YasakKalem[]; sayfa: number };
type Eslesme = { gida: string; off: string[]; haric: string[] };

const D = db as any;
const EK6: Ek6Kayit[] = D.ek6 ?? [];
const KAYNAK: string = D.ek6_kaynak ?? 'TGK Gıda Katkı Maddeleri Yönetmeliği EK-VI';
const KODLAR = D.kodlar as Record<string, { sinif: string | null; ad: string }>;

export type Ek6Bulgu = {
  gida: string;
  kod: string;
  neden: string;         // hangi kalem yüzünden
  istisna?: string;      // tablodaki istisna notu (kullanıcıya aynen gösterilir)
  sayfa: number;
};
export type Ek6Sonuc = {
  gida: string;
  kategori: string;      // eşleşen OFF etiketi
  bulgular: Ek6Bulgu[];
  degerlendirilemeyen: string[]; // ör. "Emülgatörler": verimiz yok
  kaynak: string;
};

const norm = (k: string) => k.replace(/\s/g, '').toUpperCase();
const sayi = (k: string) => Number(norm(k).match(/^E(\d{3,4})/)?.[1] ?? NaN);

/** "E 620-625" aralığında mı? Alt türler (E160A) kök sayıyla karşılaştırılır. */
export function aralikta(kod: string, aralik: string): boolean {
  const m = aralik.replace(/\s/g, '').match(/^E(\d{3,4})-(\d{3,4})$/i);
  if (!m) return false;
  const n = sayi(kod);
  return n >= Number(m[1]) && n <= Number(m[2]);
}

/** İstisna metni bir kodu açıkça muaf tutuyor mu? Yalnızca tablodaki iki istisna tanınır; gerisi kullanıcıya metin olarak gösterilir. */
function istisnaKapsar(kod: string, istisna?: string): boolean {
  if (!istisna) return false;
  const n = sayi(kod);
  if (/sitrik asit hariç/i.test(istisna)) return n === 330;
  // "Hazır ambalajlı bazlamalarda Propiyonik asit — propiyonatlar hariç": E 280-283 (EK-II Bölüm B).
  // Bazlama OFF'ta eşleştirilmediği için şu an devreye girmez.
  if (/propiyon/i.test(istisna)) return n >= 280 && n <= 283;
  return false;
}

export function eslesenGida(kategoriler: string[], eslesmeler: Eslesme[] = D.ek6_eslesme ?? []): { e: Eslesme; kategori: string } | null {
  for (const e of eslesmeler) {
    if (e.haric.some(h => kategoriler.includes(h))) continue;
    const k = e.off.find(o => kategoriler.includes(o));
    if (k) return { e, kategori: k };
  }
  return null;
}

export function ek6Kontrol(kategoriler: string[], kodlar: string[], eslesmeler?: Eslesme[]): Ek6Sonuc | null {
  const es = eslesenGida(kategoriler, eslesmeler);
  if (!es) return null;
  const kayit = EK6.find(x => x.gida === es.e.gida);
  if (!kayit) return null;

  const bulgular: Ek6Bulgu[] = [];
  const degerlendirilemeyen: string[] = [];
  for (const kalem of kayit.yasak) {
    if (kalem.tur === 'fonksiyonel_sinif' && kalem.ad !== 'Renklendiriciler') {
      degerlendirilemeyen.push(kalem.ad ?? 'bilinmeyen sınıf');
      continue;
    }
    for (const kod of kodlar) {
      const n = norm(kod);
      let uyar = false, neden = '';
      if (kalem.tur === 'tumu') { uyar = true; neden = 'Bu üründe hiçbir katkı maddesi kullanılamaz.'; }
      else if (kalem.tur === 'kod_araligi' && kalem.e_kodu && aralikta(n, kalem.e_kodu)) { uyar = true; neden = `${kalem.ad} (${kalem.e_kodu}) kullanılamaz.`; }
      else if (kalem.tur === 'fonksiyonel_sinif') {
        const r = KODLAR[n] ?? KODLAR[n.match(/^E\d{3,4}/)?.[0] ?? ''];
        if (r?.sinif === 'Renklendiriciler') { uyar = true; neden = 'Renklendiriciler kullanılamaz.'; }
      }
      if (!uyar || istisnaKapsar(n, kalem.istisna)) continue;
      if (!bulgular.some(b => b.kod === n)) bulgular.push({ gida: kayit.gida, kod: n, neden, istisna: kalem.istisna, sayfa: kayit.sayfa });
    }
  }
  return { gida: kayit.gida, kategori: es.kategori, bulgular, degerlendirilemeyen, kaynak: KAYNAK };
}
