// TEMP (cache off, Adit): restore before commit
// import { cacheLife, cacheTag } from "next/cache"

import type { Product, ProductSummary, ProductVariant } from "@/lib/product/product.types"

import { apiFetch } from "../client"
import type { ApiProductDetail, ApiProductListItem } from "./products.response"

/** Shown when a product has no photo. */
const FALLBACK_IMAGE_URL = "/images/home/product-placeholder.jpg"

/**
 * All products from GET /all-products, mapped to the app's `ProductSummary`.
 *
 * Cached with Next's "use cache": the first call asks the API and stores the result; every call
 * after that (other visitors, other pages) gets the stored copy for up to an hour
 * (`cacheLife("hours")`) instead of sending a new request. This matters because the API allows
 * only about 3 requests per second. The "products" tag lets a later phase refresh the copy on
 * demand with `revalidateTag("products")`.
 *
 * Errors are not cached: if the API fails, the error goes to the caller and the next call tries
 * the API again.
 */
export async function getProducts(): Promise<ProductSummary[]> {
  // TEMP (cache off, Adit): restore before commit (the three lines below)
  // "use cache"
  // cacheLife("hours")
  // cacheTag("products")

  const items = await apiFetch<ApiProductListItem[]>("/all-products")
  return items.map(toProductSummary)
}

/**
 * One product in full from GET /product/:slug, mapped to the app's `Product`. Returns null when
 * no product has this handle (the API answers `data: null`), so the page can show "not found".
 *
 * Cached the same way as `getProducts`, one stored copy per handle (the handle is part of the
 * cache key automatically). The page's title (`generateMetadata`) and the page itself both call
 * this; Next sends the request only once per page view, because identical `fetch` calls during
 * one render are shared.
 */
export async function getProduct(handle: string): Promise<Product | null> {
  // TEMP (cache off, Adit): restore before commit (the three lines below)
  // "use cache"
  // cacheLife("hours")
  // cacheTag("products")

  // encodeURIComponent: the handle comes from the URL, so keep characters like "/" or "?" from
  // changing which API path is called.
  const item = await apiFetch<ApiProductDetail | null>(`/product/${encodeURIComponent(handle)}`)
  return item ? toProduct(item, handle) : null
}

/**
 * Mapper for the product list (cards). This file is the only place that turns an API product
 * into the app's shape.
 * - `title` → `name`
 * - "850000.0" (full rupiah, text) → 850 (thousands, number), as the design shows prices
 * - `bestseller` / `seasonal` → `badge`
 * - first photo → `image`, with the product name as alt text when the API leaves it empty,
 *   and the placeholder photo when there is no photo
 */
function toProductSummary(item: ApiProductListItem): ProductSummary {
  const photo = item.media.nodes.find((node) => node.previewImage)?.previewImage

  return {
    handle: item.handle,
    name: item.title,
    price: toThousands(item.priceRange.maxVariantPrice.amount),
    badge: toBadge(item),
    image: {
      url: photo?.url ?? FALLBACK_IMAGE_URL,
      altText: photo?.altText || item.title,
    },
  }
}

/**
 * Mapper for the product page.
 * - `handle` comes from the URL, because the detail response has none
 * - each variant: "850000.0" → 850, and a bare number size "24" → "24 cm"
 * - `price` = the lowest variant price (the "starting price" a card would show)
 * - photos: the placeholder when there are none; alt text falls back to the product name
 * - the API sends no bestseller/seasonal here, so `badge` is left empty
 */
function toProduct(item: ApiProductDetail, handle: string): Product {
  const variants: ProductVariant[] = item.variants.nodes.map((variant) => ({
    id: variant.id,
    title: toSizeTitle(variant.title),
    price: toThousands(variant.price.amount),
    availableForSale: variant.availableForSale,
  }))
  const images = item.images.nodes.map((image) => ({
    url: image.url,
    altText: image.altText || item.title,
  }))

  return {
    handle,
    name: item.title,
    price: variants.length > 0 ? Math.min(...variants.map((variant) => variant.price)) : 0,
    description: item.description,
    images: images.length > 0 ? images : [{ url: FALLBACK_IMAGE_URL, altText: item.title }],
    variants,
  }
}

/** "850000.0" (full rupiah, text) → 850 (thousands, number), as the design shows prices. */
function toThousands(amount: string) {
  return Number(amount) / 1000
}

/**
 * Sizes come as a bare number of centimetres ("24"); the page shows "24 cm". Anything else
 * ("Slice", "Default Title") is kept as it is.
 */
function toSizeTitle(title: string) {
  return /^\d+$/.test(title) ? `${title} cm` : title
}

function toBadge(item: ApiProductListItem) {
  if (item.bestseller) return "Best Seller"
  if (item.seasonal) return "Seasonal"
  return undefined
}
