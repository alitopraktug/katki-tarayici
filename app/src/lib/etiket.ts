// Etiket fotoğrafını okuma sunucusuna (worker/) gönderir. Fotoğraf cihazda/sunucuda saklanmaz.
export type EtiketOkuma = {
  okunabildi: boolean;
  icindekiler_metni: string;
  e_kodlari: string[];
  vurgulu_alerjenler: string[];
  iz_uyarisi: string | null;
  belirsiz_kisimlar: string[];
};

export const ETIKET_URL = process.env.EXPO_PUBLIC_ETIKET_URL; // ör. http://localhost:8787/etiket

export async function etiketOku(base64: string): Promise<EtiketOkuma> {
  if (!ETIKET_URL) throw new Error('Etiket okuma sunucusu ayarlanmadı (EXPO_PUBLIC_ETIKET_URL).');
  const res = await fetch(ETIKET_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: base64 }) });
  const j = await res.json();
  if (!res.ok) throw new Error('Etiket okunamadı: ' + (j?.hata ?? res.status));
  return j as EtiketOkuma;
}
