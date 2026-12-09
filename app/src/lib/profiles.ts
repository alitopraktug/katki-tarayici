// Aile profilleri: yalnızca cihazda saklanır (AsyncStorage), sunucuya gönderilmez.
import AsyncStorage from '@react-native-async-storage/async-storage';
import ALJ from '../data/alerjenler.json';
import type { OffProduct } from './off';

export type Profil = { id: string; ad: string; alerjenler: string[]; ek5Uyari: boolean };
export const ALERJENLER = ALJ.alerjenler as { no: number; id: string; ad: string; tam_metin: string; off: string[]; e_kodlari?: string[] }[];
export const ALERJEN_KAYNAK = { ad: 'TGK Etiketleme Yönetmeliği Ek-1 (Tarım ve Orman Bakanlığı)', url: ALJ.kaynak_url };

const KEY = 'katki.profiller.v1';
export async function profilleriYukle(): Promise<Profil[]> {
  try { return JSON.parse((await AsyncStorage.getItem(KEY)) || '[]'); } catch { return []; }
}
export async function profilleriKaydet(p: Profil[]) { await AsyncStorage.setItem(KEY, JSON.stringify(p)); }

export type AlerjenEslesme = { profil: string; alerjen: string; tur: 'icerir' | 'iz' | 'katki_kodu'; kanit: string };

// Kaynak: Open Food Facts allergens/traces etiketleri + katkı kodları. Veri yoksa "eşleşme yok" ≠ "güvenli".
export function alerjenKontrol(urun: OffProduct | null, katkiKodlari: string[], profiller: Profil[]): AlerjenEslesme[] {
  if (!urun) return [];
  const out: AlerjenEslesme[] = [];
  const kodlar = katkiKodlari.map(k => k.replace(/\s/g, '').toUpperCase());
  for (const p of profiller) for (const aid of p.alerjenler) {
    const a = ALERJENLER.find(x => x.id === aid);
    if (!a) continue;
    const t = a.off.find(o => urun.alerjenTag.includes(o));
    if (t) { out.push({ profil: p.ad, alerjen: a.ad, tur: 'icerir', kanit: `Open Food Facts alerjen bilgisi: ${t}` }); continue; }
    const kod = (a.e_kodlari || []).find(e => kodlar.some(k => k.startsWith(e)));
    if (kod) { out.push({ profil: p.ad, alerjen: a.ad, tur: 'katki_kodu', kanit: `${kod} katkısı bu alerjen grubundadır (eşleştirme doğrulanmadı)` }); continue; }
    const iz = a.off.find(o => urun.izTag.includes(o));
    if (iz) out.push({ profil: p.ad, alerjen: a.ad, tur: 'iz', kanit: `Eser miktarda bulunabilir: ${iz}` });
  }
  return out;
}
