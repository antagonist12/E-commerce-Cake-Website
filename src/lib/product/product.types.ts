/*
 * Product shapes used by Home, Shop and Product Detail. Components only see these types, never
 * the raw API response (that lives in `lib/api/products/products.response.ts`).
 *
 * - `ProductSummary`: one item of the product list, for product cards (Home and Shop, from the
 *   API).
 * - `Product`: one product in full, for the product page (still dummy data).
 */

export type ProductImage = {
  url: string
  altText: string
}

/** One buyable option of a product, here a cake size ("18 cm", "Slice"). */
export type ProductVariant = {
  id: string
  title: string
  /** In thousands of rupiah, e.g. 900; shown as "900" with `formatPrice`. */
  price: number
  availableForSale: boolean
}

/**
 * One product in the product list (GET /all-products): what a product card needs. The list has
 * no description and no sizes, so this type does not have them either.
 */
export type ProductSummary = {
  /** URL slug, e.g. "red-velvet-cake" (/products/red-velvet-cake). */
  handle: string
  name: string
  /** Price on the card, in thousands of rupiah (the API gives its highest size price). */
  price: number
  /**
   * Optional label on the card image, e.g. "Best Seller". From the API, or a fixed demo badge
   * while the API sends none (`withDemoBadges` in `product.utils.ts`).
   */
  badge?: string
  /**
   * Optional small italic note under the name and price, e.g. "*Only available in Surabaya".
   * The API has no such field; Shop sets it by hand on its first products.
   */
  note?: string
  /** The photo on the card. Always set: the API mapper falls back to a placeholder photo. */
  image: ProductImage
}

/** One product in full, for the product page. Still dummy data until the product page moves to the API. */
export type Product = {
  /** URL slug, e.g. "red-velvet-cake" (/products/red-velvet-cake). */
  handle: string
  name: string
  /** Price shown on the product card (the starting price), in thousands of rupiah. */
  price: number
  /** Optional label, e.g. "Best Seller", on the card image and above the name on the page. */
  badge?: string
  /** Optional small italic note under the name and price, e.g. "*Only available in Surabaya". */
  note?: string
  description: string
  /** The first image is the one shown on the card and the page. */
  images: ProductImage[]
  variants: ProductVariant[]
}
