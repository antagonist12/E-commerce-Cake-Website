// TEMP (cache off, Adit): restore before commit
// import { cacheLife, cacheTag } from "next/cache"

import type { ProductSummary } from "@/lib/product/product.types"

import { apiFetch } from "../client"
import type { ApiProductListItem } from "./products.response"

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
 * Mapper: the only place that turns an API product into the app's shape.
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
    price: Number(item.priceRange.maxVariantPrice.amount) / 1000,
    badge: toBadge(item),
    image: {
      url: photo?.url ?? FALLBACK_IMAGE_URL,
      altText: photo?.altText || item.title,
    },
  }
}

function toBadge(item: ApiProductListItem) {
  if (item.bestseller) return "Best Seller"
  if (item.seasonal) return "Seasonal"
  return undefined
}
