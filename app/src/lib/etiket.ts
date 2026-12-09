// Etiket fotoğrafını okuma sunucusuna (worker/) gönderir. Fotoğraf cihazda/sunucuda saklanmaz.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

export type EtiketOkuma = {
  okunabildi: boolean;
  icindekiler_metni: string;
  e_kodlari: string[];
  vurgulu_alerjenler: string[];
  iz_uyarisi: string | null;
  belirsiz_kisimlar: string[];
  kalan_hak?: number;
};

// ör. http://localhost:8787  (sonunda /etiket olmadan; eski ayar /etiket ile bitiyorsa da çalışır)
const TABAN = (process.env.EXPO_PUBLIC_ETIKET_URL ?? '').replace(/\/etiket\/?$/, '').replace(/\/$/, '');

// Cihaz kimliği: rastgele UUID, kişisel bilgi değildir. Yalnızca günlük okuma hakkını saymak için.
const CIHAZ_KEY = 'katki.cihaz.v1';
let cihazOnbellek: string | null = null;
export async function cihazKimligi(): Promise<string> {
  if (cihazOnbellek) return cihazOnbellek;
  let id = await AsyncStorage.getItem(CIHAZ_KEY);
  if (!id) { id = randomUUID(); await AsyncStorage.setItem(CIHAZ_KEY, id); }
  return (cihazOnbellek = id);
}

/** Sunucunun hata kodunu kullanıcıya anlaşılır Türkçe mesaja çevirir. */
export function hataMesaji(durum: number, hata?: string): string {
  switch (hata) {
    case 'gunluk_hak_doldu': return 'Bugünkü yapay zekâ ile okuma hakkınız doldu. Yarın yenilenir. Bu arada içindekileri ambalajdan kendiniz kontrol edebilirsiniz.';
    case 'gunluk_kapasite_doldu': return 'Bugün okuma kapasitemiz doldu. Lütfen yarın tekrar deneyin.';
    case 'okunamadi': return 'İçindekiler bölümü okunamadı. Daha yakından, ışığı iyi bir yerde ve net bir fotoğraf deneyin.';
    case 'gorsel_cok_buyuk': return 'Fotoğraf çok büyük. Lütfen tekrar çekin.';
    case 'sunucu_ayarlanmadi': return 'Etiket okuma şu an kullanılamıyor.';
    case 'yogunluk': return 'Sunucu şu an yoğun. Birkaç dakika sonra tekrar deneyin; hakkınız düşmedi.';
  }
  if (durum >= 500) return 'Etiket okunurken bir sorun oldu; hakkınız düşmedi. Lütfen tekrar deneyin.';
  return 'Etiket okunamadı.';
}

/** Fotoğrafı en fazla 1600 px genişliğe küçültür ve JPEG olarak base64'e çevirir. */
export async function fotoHazirla(uri: string): Promise<string> {
  const ref = await ImageManipulator.manipulate(uri).resize({ width: 1600 }).renderAsync();
  const sonuc = await ref.saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
  if (!sonuc.base64) throw new Error('Fotoğraf hazırlanamadı.');
  return sonuc.base64;
}

export async function etiketOku(base64: string): Promise<EtiketOkuma> {
  if (!TABAN) throw new Error('Etiket okuma şu an kullanılamıyor (sunucu adresi ayarlanmadı).');
  let res: Response;
  try {
    res = await fetch(`${TABAN}/etiket`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-cihaz': await cihazKimligi() },
      body: JSON.stringify({ image: base64 }),
    });
  } catch {
    throw new Error('İnternet bağlantısı yok ya da okuma sunucusuna ulaşılamadı.');
  }
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(hataMesaji(res.status, j?.hata));
  return j as EtiketOkuma;
}
