// Premium doğrulaması SUNUCU tarafında yapılır; uygulamanın "ben premiumum" demesine güvenilmez.
// Ödeme altyapısı (Gün 4, Google Play Billing / RevenueCat) kurulana kadar bu fonksiyon herkes için false döner.
// Böylece yayına alınsa bile kimse ücretsiz kotanın üstüne çıkamaz.
//
// Gün 4'te yapılacak: ödeme sağlayıcısının resmi belgesine bakılarak, cihaz kimliği (ödeme tarafındaki
// kullanıcı kimliği) ile aktif abonelik sorgulanacak, sonuç kısa süre (ör. 10 dk) KV'de önbelleğe alınacak.

export interface PremiumEnv { ODEME_API_ANAHTARI?: string }

export async function premiumMu(_cihaz: string, env: PremiumEnv): Promise<boolean> {
  if (!env.ODEME_API_ANAHTARI) return false;
  // Ödeme entegrasyonu henüz yok: anahtar tanımlı olsa bile doğrulanmamış premium verilmez.
  return false;
}
