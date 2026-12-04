/*
 * Raw response shapes of the Natron API, exactly as it sends them (Shopify style: `nodes`,
 * prices as text in full rupiah). Only `lib/api/` uses these. The rest of the app uses the types
 * in `lib/product/product.types.ts`, which the mappers in `lib/api/products/products.ts` build.
 */

/** One item of GET /all-products. */
export type ApiProductListItem = {
  id: string
  title: string
  handle: string
  priceRange: {
    /** Full rupiah as text, e.g. { amount: "850000.0", currencyCode: "IDR" }. */
    maxVariantPrice: { amount: string; currencyCode: string }
  }
  /**
   * A Shopify metafield. The docs show null; the live response leaves it out for now. Any value
   * means the product is a best seller.
   */
  bestseller?: { value: string } | null
  /** Same as `bestseller`, for seasonal products. */
  seasonal?: { value: string } | null
  media: {
    nodes: {
      id: string
      /** null for media without a picture. `altText` is often an empty string. */
      previewImage: { url: string; altText: string | null } | null
    }[]
  }
}
