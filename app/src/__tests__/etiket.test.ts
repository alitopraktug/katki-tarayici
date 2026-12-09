import { describe, expect, test, jest, beforeEach } from '@jest/globals';

jest.mock('expo-image-manipulator', () => ({ ImageManipulator: {}, SaveFormat: { JPEG: 'jpeg' } }));
jest.mock('expo-crypto', () => ({ randomUUID: () => '0b7c2a6e-1f3d-4a5b-9c8d-123456789abc' }));

process.env.EXPO_PUBLIC_ETIKET_URL = 'http://sunucu.test/etiket';
const { etiketOku, hataMesaji, cihazKimligi } = require('../lib/etiket') as typeof import('../lib/etiket');

const yanit = (status: number, body: unknown) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) } as Response);

describe('etiket istemcisi', () => {
  beforeEach(() => { (globalThis as any).fetch = jest.fn(); });

  test('cihaz kimliği kalıcı ve UUID', async () => {
    const a = await cihazKimligi();
    expect(a).toMatch(/^[0-9a-f-]{36}$/);
    expect(await cihazKimligi()).toBe(a);
  });

  test('istek /etiket adresine x-cihaz başlığıyla gider', async () => {
    (globalThis as any).fetch.mockReturnValue(yanit(200, { okunabildi: true, icindekiler_metni: '', e_kodlari: [], vurgulu_alerjenler: [], iz_uyarisi: null, belirsiz_kisimlar: [], kalan_hak: 0 }));
    const r = await etiketOku('QUJD');
    const [url, opt] = (globalThis as any).fetch.mock.calls[0];
    expect(url).toBe('http://sunucu.test/etiket');
    expect(opt.headers['x-cihaz']).toMatch(/^[0-9a-f-]{36}$/);
    expect(r.kalan_hak).toBe(0);
  });

  test('kota dolunca anlaşılır mesaj', async () => {
    (globalThis as any).fetch.mockReturnValue(yanit(429, { hata: 'gunluk_hak_doldu' }));
    await expect(etiketOku('QUJD')).rejects.toThrow(/hakkınız doldu/);
  });

  test('ağ yoksa anlaşılır mesaj', async () => {
    (globalThis as any).fetch.mockReturnValue(Promise.reject(new TypeError('Network request failed')));
    await expect(etiketOku('QUJD')).rejects.toThrow(/İnternet bağlantısı/);
  });

  test('sunucu hatalarında "hakkınız düşmedi" denir (sunucu iade ediyor)', () => {
    expect(hataMesaji(502, 'api_hatasi')).toMatch(/düşmedi/);
    expect(hataMesaji(503, 'yogunluk')).toMatch(/düşmedi/);
  });
});
