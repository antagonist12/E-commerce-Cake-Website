/*
 * Demo labels: the API sends no bestseller/seasonal or "only in Surabaya" yet. Remove this file
 * and its calls once it does. Keyed by handle, so a product looks the same on every page.
 */

const DEMO_BADGES: Readonly<Record<string, string>> = {
  "flash-sale-product-2": "Best Seller",
  "red-velvet-christmas-edition": "Seasonal",
  donuts: "Best Seller",
  "red-velvet-pie": "Seasonal",
  "birthday-cake": "Best Seller",
  "nutella-ferrero": "Seasonal",
}

const DEMO_NOTES: Readonly<Record<string, string>> = {
  "flash-sale-product-2": "*Only available in Surabaya",
  "flash-sale-product-1": "*Only available in Surabaya",
}

type Labelled = { handle: string; badge?: string; note?: string }

/** A badge from the API always wins. */
export function withDemoBadge<T extends Labelled>(product: T): T {
  const badge = DEMO_BADGES[product.handle]
  if (product.badge || !badge) return product
  return { ...product, badge }
}

export function withDemoNote<T extends Labelled>(product: T): T {
  const note = DEMO_NOTES[product.handle]
  if (product.note || !note) return product
  return { ...product, note }
}
