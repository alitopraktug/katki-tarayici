// Maliyet koruması: günlük kotalar. Amaç faturanın kontrolden çıkmaması.
// Üç katman:
//   1. Cihaz başına günlük hak (ücretsiz: 1, premium: daha yüksek)
//   2. IP başına günlük hak (cihaz kimliğini sürekli değiştirerek ücretsiz hakkı çoğaltmayı zorlaştırır; premium muaf)
//   3. Tüm sunucu için günlük toplam tavan (ne olursa olsun bu sayıyı geçmez)
// Kişisel veri tutulmaz: cihaz kimliği uygulamanın ürettiği rastgele bir UUID, IP ise SHA-256 ile özetlenip saklanır.
// Kayıtlar 2 gün sonra kendiliğinden silinir.

export interface KotaDeposu {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}

export type KotaAyar = { ucretsizCihaz: number; premiumCihaz: number; ucretsizIp: number; gunlukToplam: number };

export const VARSAYILAN: KotaAyar = { ucretsizCihaz: 1, premiumCihaz: 30, ucretsizIp: 5, gunlukToplam: 200 };

export type KotaSonuc =
  | { izin: true; kalan: number; geriAl: () => Promise<void> }
  | { izin: false; neden: 'cihaz' | 'ip' | 'toplam'; kalan: 0 };

/** Türkiye saatine göre gün (UTC+3, yaz saati yok). */
export function gunAnahtari(simdi = new Date()): string {
  return new Date(simdi.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const cihazGecerli = (id: string | null): id is string => !!id && UUID.test(id);

export async function ipOzeti(ip: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('katki-ip:' + ip));
  return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}

const TTL = 2 * 24 * 3600;
const oku = async (d: KotaDeposu, k: string) => Number((await d.get(k)) ?? 0) || 0;

/**
 * Hakkı kontrol eder ve uygunsa bir hak düşer (rezervasyon). Okuma bizim hatamızla başarısız olursa geriAl() çağrılır.
 * Not: KV anlık tutarlı değildir; aynı anda gelen birkaç istek sınırı 1–2 aşabilir. Toplam tavan bu yüzden bütçenin altında tutulmalı.
 */
export async function hakKullan(d: KotaDeposu, ayar: KotaAyar, cihaz: string, ipH: string, premium: boolean, simdi = new Date()): Promise<KotaSonuc> {
  const g = gunAnahtari(simdi);
  const kC = `g:${g}:c:${cihaz}`, kI = `g:${g}:i:${ipH}`, kT = `g:${g}:toplam`;
  const [c, i, t] = await Promise.all([oku(d, kC), oku(d, kI), oku(d, kT)]);
  const cihazLimit = premium ? ayar.premiumCihaz : ayar.ucretsizCihaz;
  if (t >= ayar.gunlukToplam) return { izin: false, neden: 'toplam', kalan: 0 };
  if (c >= cihazLimit) return { izin: false, neden: 'cihaz', kalan: 0 };
  if (!premium && i >= ayar.ucretsizIp) return { izin: false, neden: 'ip', kalan: 0 };
  await Promise.all([d.put(kC, String(c + 1), { expirationTtl: TTL }), d.put(kI, String(i + 1), { expirationTtl: TTL }), d.put(kT, String(t + 1), { expirationTtl: TTL })]);
  return {
    izin: true,
    kalan: cihazLimit - c - 1,
    geriAl: async () => {
      const [c2, i2, t2] = await Promise.all([oku(d, kC), oku(d, kI), oku(d, kT)]);
      await Promise.all([d.put(kC, String(Math.max(0, c2 - 1)), { expirationTtl: TTL }), d.put(kI, String(Math.max(0, i2 - 1)), { expirationTtl: TTL }), d.put(kT, String(Math.max(0, t2 - 1)), { expirationTtl: TTL })]);
    },
  };
}
