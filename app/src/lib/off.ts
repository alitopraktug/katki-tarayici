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
  kaynakUrl: string;
};

const FIELDS = 'product_name,product_name_tr,brands,ingredients_text,ingredients_text_tr,additives_tags,allergens_tags,traces_tags';

export async function fetchProduct(barkod: string): Promise<OffProduct | null> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barkod)}.json?fields=${FIELDS}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'KatkiTarayici/0.1 (prototype)' } });
  if (!res.ok) return null;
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
