/* The app's product shapes; the raw API shapes are in `lib/api/products/products.response.ts`. */

export type ProductImage = {
  /** Undefined for the placeholder photo. */
  id?: string
  url: string
  altText: string
  width?: number
  height?: number
}

/** e.g. { name: "Size", value: "24" }. */
export type ProductOptionChoice = {
  name: string
  value: string
}

export type ProductOption = {
  name: string
  values: { id: string; name: string }[]
}

/** A cake size, e.g. "18 cm" or "Slice". */
export type ProductVariant = {
  id: string
  title: string
  selectedOptions: ProductOptionChoice[]
  /** In thousands of rupiah. */
  price: number
  availableForSale: boolean
}

/** A product card (GET /all-products); the list has no description or sizes. */
export type ProductSummary = {
  id: string
  /** URL slug: /products/<handle>. */
  handle: string
  name: string
  /** In thousands of rupiah; the API gives the highest size price. */
  price: number
  /** "IDR" when the API sends none. */
  currencyCode: string
  /** e.g. "Best Seller"; from the API or a demo badge (`lib/mock/demo-labels.ts`). */
  badge?: string
  /** e.g. "*Only available in Surabaya"; demo data only, the API has no such field yet. */
  note?: string
  /** Always set: the mapper falls back to a placeholder. */
  image: ProductImage
  /** Boxes etc., not cakes. */
  isPackaging: boolean
  /** API `isPO`. */
  isPreOrder: boolean
  /** No meaning documented yet. */
  metafield?: string
}

/** The product page (GET /product/:slug). */
export type Product = {
  id: string
  handle: string
  name: string
  /** The lowest size price, in thousands of rupiah. */
  price: number
  currencyCode: string
  badge?: string
  note?: string
  description: string
  /** Never empty; the first one is shown. */
  images: ProductImage[]
  variants: ProductVariant[]
  options: ProductOption[]
}
