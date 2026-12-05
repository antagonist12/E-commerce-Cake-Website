/*
 * Raw response shapes of the Natron API, exactly as it sends them (Shopify style: `nodes`,
 * prices as text in full rupiah). Only `lib/api/` uses these. The rest of the app uses the types
 * in `lib/product/product.types.ts`, which the mappers in `lib/api/products/products.ts` build.
 */

/** Price as the API sends it: full rupiah as text, e.g. { amount: "850000.0", currencyCode: "IDR" }. */
type ApiMoney = { amount: string; currencyCode: string }

/** A Shopify metafield as the API sends it. The docs show null; a value is a text. */
type ApiMetafield = { value: string } | null

/** One item of GET /all-products. */
export type ApiProductListItem = {
  id: string
  title: string
  handle: string
  /** True for packaging items. In the docs; not in the live response yet (5 Dec 2026). */
  isPackaging?: boolean | null
  /** A general metafield. In the docs (null); not in the live response yet. */
  metafield?: ApiMetafield
  /** Pre-order flag (metafield). In the docs (null); not in the live response yet. */
  isPO?: ApiMetafield
  priceRange: {
    maxVariantPrice: ApiMoney
  }
  /**
   * A Shopify metafield. The docs show null; the live response leaves it out for now. Any value
   * means the product is a best seller.
   */
  bestseller?: ApiMetafield
  /** Same as `bestseller`, for seasonal products. */
  seasonal?: ApiMetafield
  media: {
    nodes: {
      id: string
      /** null for media without a picture. `altText` is often an empty string. */
      previewImage: {
        id?: string
        url: string
        altText: string | null
        width?: number
        height?: number
      } | null
    }[]
  }
}

/**
 * `data` of GET /product/:slug. `data` is null when no product has that slug.
 * The response has no `handle`: the slug in the URL is the handle.
 */
export type ApiProductDetail = {
  id: string
  title: string
  /** Plain text, e.g. "Red Velvet Sponge, Cream Cheese, Nougat, Rum". */
  description: string
  images: {
    nodes: {
      id: string
      url: string
      width: number
      height: number
      /** Not in the live response for now; kept optional in case the API adds it. */
      altText?: string | null
    }[]
  }
  /**
   * Every buyable option with its own price and stock. A product without sizes has a single
   * variant titled "Default Title" (a Shopify convention).
   */
  variants: {
    nodes: {
      id: string
      /** The size as a bare number, e.g. "24" (= 24 cm), or "Default Title". */
      title: string
      availableForSale: boolean
      /** e.g. [{ name: "Size", value: "24" }] */
      selectedOptions: { name: string; value: string }[]
      price: ApiMoney
    }[]
  }
  /** The option names and their values, e.g. [{ name: "Size", optionValues: [{ name: "24" }] }]. */
  options: {
    name: string
    optionValues: { id: string; name: string }[]
  }[]
}
