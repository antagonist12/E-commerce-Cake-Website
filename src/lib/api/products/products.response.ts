/* Raw product API shapes (Shopify style), only for `lib/api/`; the app uses `lib/product/`. */

/** Full rupiah as text, e.g. "850000.0". */
type ApiMoney = { amount: string; currencyCode: string }

type ApiMetafield = { value: string } | null

export type ApiProductListItem = {
  id: string
  title: string
  handle: string
  /** isPackaging, metafield and isPO: in the docs, not in the live response yet. */
  isPackaging?: boolean | null
  metafield?: ApiMetafield
  isPO?: ApiMetafield
  priceRange: {
    maxVariantPrice: ApiMoney
  }
  /** Metafields; any value means yes. Not in the live response yet. */
  bestseller?: ApiMetafield
  seasonal?: ApiMetafield
  media: {
    nodes: {
      id: string
      /** `altText` is often "". */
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

/** `data` is null for an unknown slug. There is no `handle`: the URL slug is the handle. */
export type ApiProductDetail = {
  id: string
  title: string
  description: string
  images: {
    nodes: {
      id: string
      url: string
      width: number
      height: number
      /** Not in the live response yet. */
      altText?: string | null
    }[]
  }
  /** A product without sizes has one variant, "Default Title". */
  variants: {
    nodes: {
      id: string
      /** "24" (= 24 cm) or "Default Title". */
      title: string
      availableForSale: boolean
      selectedOptions: { name: string; value: string }[]
      price: ApiMoney
    }[]
  }
  options: {
    name: string
    optionValues: { id: string; name: string }[]
  }[]
}
