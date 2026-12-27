// Cached shelf-life reference (in days) for common groceries.
// Used first for instant, offline-safe demos; optional online lookup falls back here.
export const EXPIRY_REFERENCE_DB = [
  { match: 'chicken breast', category: 'Meat & Poultry', fridgeDays: 3, freezerDays: 90, openedFactor: 0.6, source: 'Cached reference' },
  { match: 'milk', category: 'Dairy', fridgeDays: 7, freezerDays: 30, openedFactor: 0.6, source: 'Cached reference' },
  { match: 'spinach', category: 'Produce', fridgeDays: 5, freezerDays: 60, openedFactor: 0.6, source: 'Cached reference' },
  { match: 'bread', category: 'Bakery', fridgeDays: 7, pantryDays: 4, freezerDays: 60, openedFactor: 0.7, source: 'Cached reference' },
  { match: 'rice', category: 'Pantry', pantryDays: 365, fridgeDays: 365, freezerDays: 365, openedFactor: 1.0, source: 'Cached reference' },
  { match: 'leftovers', category: 'Leftovers', fridgeDays: 3, freezerDays: 60, openedFactor: 0.6, source: 'Cached reference' },
];

export function findCachedReference(name = '') {
  const normalized = name.toLowerCase().trim();
  if (!normalized) return null;
  return EXPIRY_REFERENCE_DB.find((entry) => normalized.includes(entry.match)) || null;
}

// Optional online lookup (OpenFoodFacts search) with strict timeout so live demos never stall.
export async function lookupProductReferenceOnline(name) {
  const query = encodeURIComponent(name.trim());
  if (!query) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${query}&search_simple=1&action=process&json=1&page_size=1`,
      { signal: controller.signal }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const product = data?.products?.[0];
    if (!product) return null;

    return {
      productName: product.product_name || name,
      brands: product.brands || '',
      categories: product.categories || '',
      source: 'Online lookup (OpenFoodFacts)',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}