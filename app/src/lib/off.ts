// Open Food Facts API v2 – ürün sorgusu.
// Docs: https://openfoodfacts.github.io/openfoodfacts-server/api/
export type OffProduct = {
  barkod: string;
  ad: string | null;
  marka: string | null;
  icindekiler: string | null;
  katkiKodlari: string[];
  alerjenTag: string[];
  izTag: string[];
  kategoriTag: string[];
  kaynakUrl: string;
};

const FIELDS = 'product_name,product_name_tr,brands,ingredients_text,ingredients_text_tr,additives_tags,allergens_tags,traces_tags,categories_tags';

export class BaglantiHatasi extends Error {}

/** Barkod: yalnız rakam, 8–14 hane (EAN-8, UPC, EAN-13, GTIN-14). */
export function barkodGecerli(b: string): boolean {
  return /^\d{8,14}$/.test(b);
}

/** Ürün yoksa null döner; ağ / sunucu sorununda BaglantiHatasi fırlatır ("bulunamadı" ile karıştırılmasın). */
export async function fetchProduct(barkod: string, zamanAsimiMs = 10000): Promise<OffProduct | null> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barkod)}.json?fields=${FIELDS}`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), zamanAsimiMs);
  let res: Response;
  try {
    res = await fetch(url, { headers: { 'User-Agent': 'KatkiTarayici/0.1' }, signal: ctrl.signal });
  } catch (e: any) {
    throw new BaglantiHatasi(e?.name === 'AbortError' ? 'Open Food Facts yanıt vermedi (zaman aşımı).' : "İnternet bağlantısı yok ya da Open Food Facts'e ulaşılamadı.");
  } finally { clearTimeout(t); }
  if (res.status === 404) return null;
  if (!res.ok) throw new BaglantiHatasi(`Open Food Facts geçici olarak hata verdi (${res.status}).`);
  const j = await res.json();
  if (j.status !== 1 || !j.product) return null;
  const p = j.product;
  const tags: string[] = p.additives_tags || [];
  return {
    barkod,
    ad: p.product_name_tr || p.product_name || null,
    marka: p.brands || null,
    icindekiler: p.ingredients_text_tr || p.ingredients_text || null,
    katkiKodlari: tags.map(t => t.replace(/^[a-z]{2}:/, '').toUpperCase()),
    alerjenTag: p.allergens_tags || [],
    izTag: p.traces_tags || [],
    kategoriTag: p.categories_tags || [],
    kaynakUrl: `https://world.openfoodfacts.org/product/${encodeURIComponent(barkod)}`,
  };
}

// İçindekiler metninden E-kodlarını yakalar ("E 330", "E-160a", "e471").
export function extractECodes(text: string | null): string[] {
  if (!text) return [];
  const out = new Set<string>();
  for (const m of text.matchAll(/\bE\s?-?\s?(\d{3,4})\s?([a-f])?(?:\s?\((i{1,3}|iv|v)\))?/gi)) {
    out.add(`E${m[1]}${(m[2] || '').toUpperCase()}${m[3] ? `(${m[3].toUpperCase()})` : ''}`);
  }
  return [...out];
}
