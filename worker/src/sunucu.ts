// Etiket fotoğrafından içindekiler metnini okur. Fotoğraf saklanmaz; yalnızca okunur ve yanıt döner.
// POST /etiket  başlık: x-cihaz: <uuid>   gövde: { "image": "<base64 jpeg>" }  ->  EtiketSonuc JSON + kalan_hak
// GET  /durum   başlık: x-cihaz: <uuid>   ->  { premium, gunluk_hak }
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { cihazGecerli, hakKullan, ipOzeti, KotaAyar, KotaDeposu, VARSAYILAN } from './kota';
import { premiumMu, PremiumEnv } from './premium';

export interface Env extends PremiumEnv {
  ANTHROPIC_API_KEY: string;
  KOTA: KotaDeposu;
  MODEL?: string;
  UCRETSIZ_CIHAZ?: string; PREMIUM_CIHAZ?: string; UCRETSIZ_IP?: string; GUNLUK_TOPLAM?: string;
}

const EtiketSonuc = z.object({
  okunabildi: z.boolean().describe('İçindekiler bölümü fotoğrafta okunabiliyor mu'),
  icindekiler_metni: z.string().describe('Etikette yazdığı gibi, harfi harfine; okunamayan yerler [?]'),
  e_kodlari: z.array(z.string()).describe('Metinde açıkça yazan E-kodları, ör. "E330", "E160a". Yalnızca adı yazan katkıları koda ÇEVİRME.'),
  vurgulu_alerjenler: z.array(z.string()).describe('Kalın/büyük harfle vurgulanmış alerjen sözcükleri, yazıldığı gibi'),
  iz_uyarisi: z.string().nullable().describe('"... içerebilir" türü iz uyarısı varsa aynen'),
  belirsiz_kisimlar: z.array(z.string()).describe('Emin olunamayan okumalar'),
});
export type EtiketSonucT = z.infer<typeof EtiketSonuc>;

const SISTEM = `Bir gıda etiketinin fotoğrafından yalnızca okuma yaparsın. Kurallar:
- Sadece fotoğrafta gördüğünü yaz. Tahmin etme, eksik sözcüğü tamamlama; emin olmadığın yeri [?] ile işaretle ve belirsiz_kisimlar listesine ekle.
- Katkı adlarını E-koduna çevirme; yalnızca etikette yazan kodları e_kodlari listesine koy.
- Sağlık, helal veya yasal yorum yapma.
- İçindekiler bölümü görünmüyorsa okunabildi=false ve metni boş bırak.`;

// ~1,5 MB JPEG. Uygulama göndermeden önce fotoğrafı küçültür; bunun üstü kötüye kullanım ya da hata sayılır.
export const MAKS_BASE64 = 2_000_000;

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, x-cihaz', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json', ...CORS } });

function ayar(env: Env): KotaAyar {
  const n = (v: string | undefined, d: number) => (v && /^\d+$/.test(v) ? Number(v) : d);
  return {
    ucretsizCihaz: n(env.UCRETSIZ_CIHAZ, VARSAYILAN.ucretsizCihaz),
    premiumCihaz: n(env.PREMIUM_CIHAZ, VARSAYILAN.premiumCihaz),
    ucretsizIp: n(env.UCRETSIZ_IP, VARSAYILAN.ucretsizIp),
    gunlukToplam: n(env.GUNLUK_TOPLAM, VARSAYILAN.gunlukToplam),
  };
}

export type Okuyucu = (image: string, env: Env) => Promise<{ sonuc: EtiketSonucT | null; model: string }>;

const claudeIleOku: Okuyucu = async (image, env) => {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const res = await client.messages.parse({
    model: env.MODEL || 'claude-opus-5-5',
    max_tokens: 16000,
    system: SISTEM,
    output_config: { effort: 'low', format: zodOutputFormat(EtiketSonuc) },
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } },
        { type: 'text', text: 'Bu etiketin içindekiler bölümünü oku.' },
      ],
    }],
  });
  return { sonuc: res.stop_reason === 'refusal' ? null : res.parsed_output ?? null, model: res.model };
};

export async function isle(req: Request, env: Env, okuyucu: Okuyucu = claudeIleOku): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const yol = new URL(req.url).pathname;
  const cihaz = req.headers.get('x-cihaz');

  if (req.method === 'GET' && yol === '/durum') {
    if (!cihazGecerli(cihaz)) return json({ hata: 'cihaz_kimligi_gecersiz' }, 400);
    const premium = await premiumMu(cihaz, env);
    const a = ayar(env);
    return json({ premium, gunluk_hak: premium ? a.premiumCihaz : a.ucretsizCihaz });
  }
  if (req.method !== 'POST' || yol !== '/etiket') return json({ hata: 'bulunamadi' }, 404);
  if (!cihazGecerli(cihaz)) return json({ hata: 'cihaz_kimligi_gecersiz' }, 400);

  let image: string;
  try { image = ((await req.json()) as { image?: string }).image ?? ''; } catch { return json({ hata: 'gecersiz_istek' }, 400); }
  if (typeof image !== 'string') return json({ hata: 'gecersiz_istek' }, 400);
  image = image.replace(/^data:image\/\w+;base64,/, '');
  if (!image) return json({ hata: 'gorsel_yok' }, 400);
  if (image.length > MAKS_BASE64) return json({ hata: 'gorsel_cok_buyuk' }, 413);
  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(image.slice(0, 1000))) return json({ hata: 'gecersiz_gorsel' }, 400);

  if (!env.ANTHROPIC_API_KEY || !env.KOTA) { console.error('Sunucu ayarı eksik: ANTHROPIC_API_KEY veya KOTA'); return json({ hata: 'sunucu_ayarlanmadi' }, 503); }

  const premium = await premiumMu(cihaz, env);
  const ip = req.headers.get('cf-connecting-ip') ?? 'yerel';
  const hak = await hakKullan(env.KOTA, ayar(env), cihaz, await ipOzeti(ip), premium);
  if (!hak.izin) return json({ hata: hak.neden === 'toplam' ? 'gunluk_kapasite_doldu' : 'gunluk_hak_doldu', neden: hak.neden, premium }, 429);

  try {
    const { sonuc, model } = await okuyucu(image, env);
    // Okunamayan fotoğraf da hak harcar: yoksa bulanık fotoğrafla sınırsız deneme yapılabilir.
    if (!sonuc) return json({ hata: 'okunamadi', kalan_hak: hak.kalan }, 422);
    return json({ ...sonuc, kaynak: 'yapay_zeka_okumasi', model, kalan_hak: hak.kalan });
  } catch (e) {
    await hak.geriAl(); // bizim ya da sağlayıcının hatası: kullanıcının hakkı yanmasın
    if (e instanceof Anthropic.RateLimitError) return json({ hata: 'yogunluk' }, 503);
    if (e instanceof Anthropic.APIError) { console.error('API hatası', e.status); return json({ hata: 'api_hatasi' }, 502); }
    console.error(e);
    return json({ hata: 'bilinmeyen' }, 500);
  }
}

