import { describe, expect, test, vi } from 'vitest';
import Anthropic from '@anthropic-ai/sdk';
import { Env, isle, MAKS_BASE64, Okuyucu } from './sunucu';
import { gunAnahtari, hakKullan, KotaDeposu, VARSAYILAN } from './kota';

const bellek = (): KotaDeposu & { m: Map<string, string> } => {
  const m = new Map<string, string>();
  return { m, get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } };
};
const C1 = '0b7c2a6e-1f3d-4a5b-9c8d-123456789abc';
const C2 = '1b7c2a6e-1f3d-4a5b-9c8d-123456789abc';
const env = (o: Partial<Env> = {}): Env => ({ ANTHROPIC_API_KEY: 'test', KOTA: bellek(), ...o });
const iyi: Okuyucu = async () => ({ sonuc: { okunabildi: true, icindekiler_metni: 'şeker, E330', e_kodlari: ['E330'], vurgulu_alerjenler: [], iz_uyarisi: null, belirsiz_kisimlar: [] }, model: 'test' });
const istek = (cihaz: string | null = C1, image: unknown = 'QUJD', ip = '1.1.1.1') =>
  new Request('https://x/etiket', { method: 'POST', headers: { 'content-type': 'application/json', ...(cihaz ? { 'x-cihaz': cihaz } : {}), 'cf-connecting-ip': ip }, body: JSON.stringify({ image }) });

describe('istek doğrulama', () => {
  test('cihaz kimliği yoksa / bozuksa 400', async () => {
    expect((await isle(istek(null), env(), iyi)).status).toBe(400);
    expect((await isle(istek('abc'), env(), iyi)).status).toBe(400);
  });
  test('boş görsel 400, çok büyük 413, base64 değil 400', async () => {
    expect((await isle(istek(C1, ''), env(), iyi)).status).toBe(400);
    expect((await isle(istek(C1, 'A'.repeat(MAKS_BASE64 + 1)), env(), iyi)).status).toBe(413);
    expect((await isle(istek(C1, '<script>'), env(), iyi)).status).toBe(400);
    expect((await isle(istek(C1, 123), env(), iyi)).status).toBe(400);
  });
  test('anahtar ya da KOTA yoksa 503 ve API çağrılmaz', async () => {
    const o = vi.fn(iyi);
    expect((await isle(istek(), env({ ANTHROPIC_API_KEY: '' }), o)).status).toBe(503);
    expect((await isle(istek(), env({ KOTA: undefined as any }), o)).status).toBe(503);
    expect(o).not.toHaveBeenCalled();
  });
  test('bilinmeyen yol 404', async () => {
    expect((await isle(new Request('https://x/baska', { method: 'POST' }), env(), iyi)).status).toBe(404);
  });
});

describe('kota (ücretsiz: günde 1)', () => {
  test('ilk okuma geçer, ikincisi 429 ve API çağrılmaz', async () => {
    const e = env(); const o = vi.fn(iyi);
    const r1 = await isle(istek(), e, o);
    expect(r1.status).toBe(200);
    expect((await r1.json() as any).kalan_hak).toBe(0);
    const r2 = await isle(istek(), e, o);
    expect(r2.status).toBe(429);
    expect((await r2.json() as any).neden).toBe('cihaz');
    expect(o).toHaveBeenCalledTimes(1);
  });
  test('cihaz değiştirerek aynı IP\'den en fazla 5 ücretsiz okuma', async () => {
    const e = env(); let ok = 0;
    for (let i = 0; i < 8; i++) {
      const id = `${i}b7c2a6e-1f3d-4a5b-9c8d-123456789abc`;
      if ((await isle(istek(id), e, iyi)).status === 200) ok++;
    }
    expect(ok).toBe(VARSAYILAN.ucretsizIp);
  });
  test('günlük toplam tavan herkesi durdurur', async () => {
    const e = env({ GUNLUK_TOPLAM: '2' });
    expect((await isle(istek(C1, 'QUJD', '1.1.1.1'), e, iyi)).status).toBe(200);
    expect((await isle(istek(C2, 'QUJD', '2.2.2.2'), e, iyi)).status).toBe(200);
    const r = await isle(istek('2b7c2a6e-1f3d-4a5b-9c8d-123456789abc', 'QUJD', '3.3.3.3'), e, iyi);
    expect(r.status).toBe(429);
    expect((await r.json() as any).hata).toBe('gunluk_kapasite_doldu');
  });
  test('sağlayıcı hatasında hak iade edilir', async () => {
    const e = env();
    const bozuk: Okuyucu = async () => { throw new Error('ağ'); };
    expect((await isle(istek(), e, bozuk)).status).toBe(500);
    expect((await isle(istek(), e, iyi)).status).toBe(200);
  });
  test('okunamayan fotoğraf hak harcar (sınırsız deneme olmasın)', async () => {
    const e = env();
    const okunamaz: Okuyucu = async () => ({ sonuc: null, model: 't' });
    expect((await isle(istek(), e, okunamaz)).status).toBe(422);
    expect((await isle(istek(), e, iyi)).status).toBe(429);
  });
  test('ertesi gün hak yenilenir', async () => {
    const d = bellek();
    const bugun = new Date('2026-12-09T10:00:00Z'), yarin = new Date('2026-12-10T10:00:00Z');
    expect((await hakKullan(d, VARSAYILAN, C1, 'ip', false, bugun)).izin).toBe(true);
    expect((await hakKullan(d, VARSAYILAN, C1, 'ip', false, bugun)).izin).toBe(false);
    expect((await hakKullan(d, VARSAYILAN, C1, 'ip', false, yarin)).izin).toBe(true);
  });
  test('gün Türkiye saatine göre döner (UTC 21:00 = TR 00:00)', () => {
    expect(gunAnahtari(new Date('2026-12-09T20:59:00Z'))).toBe('2026-12-09');
    expect(gunAnahtari(new Date('2026-12-09T21:00:00Z'))).toBe('2026-12-10');
  });
  test('ham IP saklanmaz', async () => {
    const e = env();
    await isle(istek(C1, 'QUJD', '85.105.1.2'), e, iyi);
    expect([...(e.KOTA as any).m.keys()].join(' ')).not.toContain('85.105.1.2');
  });
});

describe('premium', () => {
  test('ödeme entegrasyonu yokken kimse premium sayılmaz', async () => {
    const r = await isle(new Request('https://x/durum', { headers: { 'x-cihaz': C1 } }), env({ ODEME_API_ANAHTARI: 'x' }), iyi);
    expect(await r.json()).toEqual({ premium: false, gunluk_hak: 1 });
  });
});

test('Anthropic hata sınıfları mevcut', () => {
  expect(typeof Anthropic.RateLimitError).toBe('function');
});
