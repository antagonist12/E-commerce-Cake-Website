/**
 * The product shape used by Home, Shop and Product Detail.
 *
 * Close to the product the API returns (GET /all-products and GET /product/:slug, Shopify
 * style), with only the fields the pages use today. The API phase maps the API response to this
 * shape: `title` → `name`, `price.amount` → `price` (in thousands), `images.nodes` → `images`,
 * `variants.nodes` → `variants`, `bestseller` / `seasonal` → `badge`.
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
  /** Empty for products from the list (GET /all-products has no description). */
  description: string
  /** The first image is the one shown on the card and the page. */
  images: ProductImage[]
  /** Empty for products from the list (GET /all-products has no variants). */
  variants: ProductVariant[]
}
