# Katkı Tarayıcı – Gizlilik Politikası ve KVKK Aydınlatma Metni

> **TASLAK.** Hazırlayan: Claude, 2026-12-09. Hukuki danışmanlık değildir.
> Yayından önce:
> - `[DOLDURULACAK]` alanlarını doldurun.
> - Metni bir hukukçuya gösterin, özellikle yurt dışına aktarım bölümünü (KVKK m.9).
> - Üçüncü taraf koşullarını (Anthropic, Cloudflare, Open Food Facts, Google Play) güncel hâlleriyle kontrol edin.
>
> Bu metin uygulamanın **gerçekte yaptığını** anlatır. Kod değişirse metin de güncellenmelidir. Her bölümün yanında ilgili kod dosyası yazılıdır.

Son güncelleme: [DOLDURULACAK – yayın tarihi]

## 1. Kısaca

- Hesap açmanız gerekmez. Adınızı, e-postanızı, telefon numaranızı ya da konumunuzu istemeyiz.
- Reklam yoktur. Kullanımınızı izleyen analiz araçları yoktur. Verileriniz satılmaz.
- Aile profilleri ve alerji seçimleri **yalnızca telefonunuzda** saklanır, bize gönderilmez.
- Etiket fotoğrafı yalnızca okunmak için gönderilir ve **saklanmaz**.

## 2. Veri sorumlusu

[DOLDURULACAK – ad soyad / şirket unvanı, adres, iletişim e-postası]

## 3. Hangi veriler, nerede, neden

### 3.1 Telefonunuzda kalan veriler (bize ulaşmaz)

| Veri | Neden | Kod |
|---|---|---|
| Aile profilleri: profil adı, seçilen alerjenler, çocuk uyarısı tercihi | Ürünlerde size uyarı gösterebilmek | `app/src/lib/profiles.ts` |
| Rastgele cihaz kimliği (ör. `0b7c2a6e-…`) | Günlük ücretsiz okuma hakkını saymak. Adınızla ya da telefonunuzun donanım kimliğiyle bağlantısı yoktur. | `app/src/lib/etiket.ts` |

Bu verileri uygulamayı silerek tamamen kaldırabilirsiniz. Profilleri uygulama içinden tek tek de silebilirsiniz.

> Profil adı olarak gerçek bir isim girmek zorunda değilsiniz ("Çocuk 1" gibi bir ad da olur). Alerji bilgisi sağlık verisi sayılabilir; bu yüzden telefon dışına hiç çıkmaz.

### 3.2 Barkod sorgusu → Open Food Facts

- **Ne gider:** Okuttuğunuz barkod numarası. Her internet isteğinde olduğu gibi IP adresiniz de karşı sunucuya ulaşır.
- **Kime:** Open Food Facts. Fransa merkezli, kâr amacı gütmeyen, herkese açık bir gıda veritabanıdır.
- **Neden:** Ürünün adını, içindekiler listesini ve katkı bilgisini getirmek.
- **Not:** Open Food Facts kendi gizlilik politikasına tabidir: https://world.openfoodfacts.org/privacy
- **Kod:** `app/src/lib/off.ts`

### 3.3 Etiket fotoğrafı okuma (yapay zekâ)

Bu yalnızca **"Etiketi fotoğrafla"** düğmesine bastığınızda olur.

- **Ne gider:**
  - içindekiler bölümünün küçültülmüş fotoğrafı,
  - rastgele cihaz kimliği,
  - IP adresiniz.
- **Kime, hangi sırayla:**
  1. Bizim okuma sunucumuz. Cloudflare Workers üzerinde çalışır.
  2. Sunucumuz fotoğrafı, metnin okunması için Anthropic'e (ABD) iletir.
- **Neden:** Ambalajdaki içindekiler metnini okumak.
- **Saklama:**
  - Sunucumuz fotoğrafı **kaydetmez**; okuma bitince bellekten silinir.
  - Anthropic'in API üzerinden gelen veriyi ne kadar süre tuttuğu kendi ticari koşullarına bağlıdır: [DOLDURULACAK – yayından önce Anthropic'in güncel veri saklama koşuluna bakılıp yazılacak; bu taslakta tahminle süre yazılmadı].
- **Günlük hak sayacı:**
  - Sunucumuz, günlük okuma hakkını saymak için cihaz kimliğini ve IP adresinizin **geri çevrilemez özetini** (SHA-256) tutar.
  - IP adresinizin kendisi kaydedilmez.
  - Bu sayaçlar **2 gün sonra kendiliğinden silinir.**
- **Fotoğrafta kişisel bilgi olmamalı:** Lütfen yalnızca ambalajı çekin. Yüz, belge ya da başka kişisel bilgi içeren fotoğraf göndermeyin.
- **Kod:** `worker/src/sunucu.ts`, `worker/src/kota.ts`

### 3.4 Kamera

Kamera yalnızca barkod okumak ve etiket fotoğrafı çekmek için kullanılır. Barkod okurken görüntü kaydedilmez. Etiket fotoğrafı telefonun galerisine kaydedilmez.

### 3.5 Premium üyelik (henüz yok)

[DOLDURULACAK – ödeme sistemi eklendiğinde]
Ödeme Google Play üzerinden yapılır. Kart bilgileriniz bize ulaşmaz. Abonelik durumunu doğrulamak için ödeme sağlayıcısından yalnızca "aktif / değil" bilgisi alınır.

## 4. Yurt dışına aktarım

Barkod sorgusu Fransa'ya (Open Food Facts), etiket okuma ise Cloudflare'in sunucuları ve ABD (Anthropic) üzerinden gerçekleşir.

[DOLDURULACAK – hukukçu: KVKK m.9 kapsamında aktarımın dayanağı (ör. açık rıza, standart sözleşme) ve uygulamada alınacak onay biçimi]

## 5. Çocuklar

Uygulama her yaştan kullanıcı için tasarlanmıştır. Hiçbir kullanıcıdan, çocuklar dahil, kimlik bilgisi istenmez. Çocuk profilleri yalnızca ebeveynin telefonunda tutulur.

## 6. Haklarınız (KVKK m.11)

Kişisel verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini ya da silinmesini isteme gibi haklarınız için [DOLDURULACAK – iletişim adresi] adresine yazabilirsiniz.

Bilmeniz gerekenler:
- Sunucumuzda adınızla ilişkilendirilebilecek bir kayıt tutulmaz.
- Sayaç kayıtları 2 gün içinde kendiliğinden silinir.

## 7. Bu uygulama ne değildir

- Tıbbi tavsiye vermez.
- Bilgiler mevzuattan ve açık kaynaklardan derlenmiştir; uzman onayından geçmemiştir.
- Ambalajdaki etiket her zaman esastır.

## 8. Değişiklikler

Bu metin değişirse uygulama içinde ve bu sayfada tarihiyle duyurulur.
