/*
 * Dummy data. Replaced by API data in the API phase.
 *
 * Demo labels: the API sends no bestseller/seasonal and no "only in Surabaya" field yet. Remove
 * this file (and its calls in HomeScreen, ShopScreen and ProductDetailScreen) once it does.
 *
 * The labels are tied to a product's handle, not to its place in a list, so a product shows the
 * same badge on Home, Shop and its own page. Handles taken from GET /all-products on 4 Dec 2026,
 * picked so Home and Shop look exactly as they did with the earlier position-based list.
 */

/** Badge per product handle. A handle that is not listed gets no demo badge. */
const DEMO_BADGES: Readonly<Record<string, string>> = {
  "flash-sale-product-2": "Best Seller",
  "red-velvet-christmas-edition": "Seasonal",
  donuts: "Best Seller",
  "red-velvet-pie": "Seasonal",
  "birthday-cake": "Best Seller",
  "nutella-ferrero": "Seasonal",
}

/** Small italic note per product handle, as in the Figma Shop frame. */
const DEMO_NOTES: Readonly<Record<string, string>> = {
  "flash-sale-product-2": "*Only available in Surabaya",
  "flash-sale-product-1": "*Only available in Surabaya",
}

/** Anything with a handle and an optional badge or note: a card product or a full product. */
type Labelled = { handle: string; badge?: string; note?: string }

/**
 * Adds the demo badge for this product's handle. A badge from the API always wins, and a handle
 * that is not in the list is returned unchanged.
 */
export function withDemoBadge<T extends Labelled>(product: T): T {
  const badge = DEMO_BADGES[product.handle]
  if (product.badge || !badge) return product
  return { ...product, badge }
}

/** Same as `withDemoBadge`, for the "*Only available in Surabaya" note. */
export function withDemoNote<T extends Labelled>(product: T): T {
  const note = DEMO_NOTES[product.handle]
  if (product.note || !note) return product
  return { ...product, note }
}
