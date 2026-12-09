// Etiket fotoğrafından içindekiler metnini okur. Fotoğraf saklanmaz; yalnızca okunur ve yanıt döner.
// POST /etiket  { "image": "<base64 jpeg>" }  ->  EtiketSonuc JSON
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';

interface Env { ANTHROPIC_API_KEY: string }

const EtiketSonuc = z.object({
  okunabildi: z.boolean().describe('İçindekiler bölümü fotoğrafta okunabiliyor mu'),
  icindekiler_metni: z.string().describe('Etikette yazdığı gibi, harfi harfine; okunamayan yerler [?]'),
  e_kodlari: z.array(z.string()).describe('Metinde açıkça yazan E-kodları, ör. "E330", "E160a". Yalnızca adı yazan katkıları koda ÇEVİRME.'),
  vurgulu_alerjenler: z.array(z.string()).describe('Kalın/büyük harfle vurgulanmış alerjen sözcükleri, yazıldığı gibi'),
  iz_uyarisi: z.string().nullable().describe('"... içerebilir" türü iz uyarısı varsa aynen'),
  belirsiz_kisimlar: z.array(z.string()).describe('Emin olunamayan okumalar'),
});

const SISTEM = `Bir gıda etiketinin fotoğrafından yalnızca okuma yaparsın. Kurallar:
- Sadece fotoğrafta gördüğünü yaz. Tahmin etme, eksik sözcüğü tamamlama; emin olmadığın yeri [?] ile işaretle ve belirsiz_kisimlar listesine ekle.
- Katkı adlarını E-koduna çevirme; yalnızca etikette yazan kodları e_kodlari listesine koy.
- Sağlık, helal veya yasal yorum yapma.
- İçindekiler bölümü görünmüyorsa okunabildi=false ve metni boş bırak.`;

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json', ...CORS } });

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST' || new URL(req.url).pathname !== '/etiket') return json({ hata: 'bulunamadi' }, 404);
    let image: string;
    try { image = ((await req.json()) as { image?: string }).image ?? ''; } catch { return json({ hata: 'gecersiz_istek' }, 400); }
    image = image.replace(/^data:image\/\w+;base64,/, '');
    if (!image || image.length > 7_000_000) return json({ hata: 'gorsel_yok_veya_cok_buyuk' }, 400);

    if (!env.ANTHROPIC_API_KEY) return json({ hata: 'sunucu_ayarlanmadi' }, 503);
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const res = await client.messages.parse({
        model: 'claude-opus-5-5',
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
      if (res.stop_reason === 'refusal' || !res.parsed_output) return json({ hata: 'okunamadi' }, 422);
      return json({ ...res.parsed_output, kaynak: 'yapay_zeka_okumasi', model: res.model });
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ hata: 'yogunluk' }, 429);
      if (e instanceof Anthropic.APIError) return json({ hata: 'api_hatasi', durum: e.status }, 502);
      console.error(e);
      return json({ hata: 'bilinmeyen' }, 500);
    }
  },
};
