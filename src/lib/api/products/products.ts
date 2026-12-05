import { cacheLife, cacheTag } from "next/cache"

import type { Product, ProductSummary, ProductVariant } from "@/lib/product/product.types"

import { apiFetch } from "../client"
import { FALLBACK_IMAGE_URL, toCurrencyCode, toSizeTitle, toThousands } from "../mappers"
import type { ApiProductDetail, ApiProductListItem } from "./products.response"

/**
 * How long a stored copy of the products is used (Next "use cache", seconds):
 * - `revalidate` 30: after 30 seconds the next visitor still gets the stored copy straight away,
 *   and Next asks the API for a fresh one in the background;
 * - `stale` 30: the browser reuses what it has for 30 seconds before asking the server again;
 * - `expire` 600: a copy nobody asked for in 10 minutes is thrown away; the next visitor then
 *   waits for the API.
 * Short enough that price or stock changes show up quickly, long enough to stay well under the
 * API's rate limit (about 3 requests per second).
 */
const PRODUCTS_CACHE_LIFE = { stale: 30, revalidate: 30, expire: 600 }

/**
 * All products from GET /all-products, mapped to the app's `ProductSummary`.
 *
 * Cached with Next's "use cache": the first call asks the API and stores the result; calls after
 * that (other visitors, other pages) get the stored copy (see `PRODUCTS_CACHE_LIFE`) instead of
 * sending a new request. This matters because the API allows only about 3 requests per second.
 * The "products" tag lets a later phase refresh the copy on demand with
 * `revalidateTag("products")`.
 *
 * Errors are not cached: if the API fails, the error goes to the caller and the next call tries
 * the API again.
 */
export async function getProducts(): Promise<ProductSummary[]> {
  "use cache"
  cacheLife(PRODUCTS_CACHE_LIFE)
  cacheTag("products")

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
  "use cache"
  cacheLife(PRODUCTS_CACHE_LIFE)
  cacheTag("products")

  // encodeURIComponent: the handle comes from the URL, so keep characters like "/" or "?" from
  // changing which API path is called.
  const item = await apiFetch<ApiProductDetail | null>(`/product/${encodeURIComponent(handle)}`)
  return item ? toProduct(item, handle) : null
}

/**
 * Mapper for the product list (cards). This file is the only place that turns an API product
 * into the app's shape.
 * - `title` → `name`
 * - "850000.0" (full rupiah, text) → 850 (thousands, number), as the design shows prices, and
 *   its `currencyCode` ("IDR" when missing)
 * - `isPO` / `bestseller` / `seasonal` → `badge` ("Pre-Order" first)
 * - first photo → `image`, with the product name as alt text when the API leaves it empty,
 *   and the placeholder photo when there is no photo (id, width, height kept when sent)
 * - `isPackaging` → `isPackaging`, `isPO` → `isPreOrder`, `metafield` → its value (all three are
 *   in the docs but not in the live response yet, so they default to false / undefined)
 */
function toProductSummary(item: ApiProductListItem): ProductSummary {
  const photo = item.media.nodes.find((node) => node.previewImage)?.previewImage

  return {
    id: item.id,
    handle: item.handle,
    name: item.title,
    price: toThousands(item.priceRange.maxVariantPrice.amount),
    currencyCode: toCurrencyCode(item.priceRange.maxVariantPrice),
    badge: toBadge(item),
    image: photo
      ? {
          id: photo.id,
          url: photo.url,
          altText: photo.altText || item.title,
          width: photo.width,
          height: photo.height,
        }
      : { url: FALLBACK_IMAGE_URL, altText: item.title },
    isPackaging: item.isPackaging === true,
    isPreOrder: isMetafieldOn(item.isPO),
    metafield: item.metafield?.value,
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
    selectedOptions: variant.selectedOptions ?? [],
    price: toThousands(variant.price.amount),
    availableForSale: variant.availableForSale,
  }))
  const images = item.images.nodes.map((image) => ({
    id: image.id,
    url: image.url,
    altText: image.altText || item.title,
    width: image.width,
    height: image.height,
  }))

  return {
    id: item.id,
    handle,
    name: item.title,
    price: variants.length > 0 ? Math.min(...variants.map((variant) => variant.price)) : 0,
    // All sizes of one product share a currency, so the first one is enough.
    currencyCode: toCurrencyCode(item.variants.nodes[0]?.price),
    description: item.description,
    images: images.length > 0 ? images : [{ url: FALLBACK_IMAGE_URL, altText: item.title }],
    variants,
    options: (item.options ?? []).map((option) => ({
      name: option.name,
      values: option.optionValues,
    })),
  }
}

/**
 * A yes/no metafield: on when it has a value other than "false". The docs only show null, so this
 * is a guess until the API sends real values.
 *
 * @example
 * isMetafieldOn({ value: "true" }) // true
 * isMetafieldOn(null) // false
 */
function isMetafieldOn(metafield: { value: string } | null | undefined) {
  return Boolean(metafield?.value) && metafield?.value !== "false"
}

/**
 * The one badge a card shows. Pre-order comes first: it changes when the cake can be had, which
 * matters more to the buyer than "Best Seller". Same badge look as the others.
 */
function toBadge(item: ApiProductListItem) {
  if (isMetafieldOn(item.isPO)) return "Pre-Order"
  if (item.bestseller) return "Best Seller"
  if (item.seasonal) return "Seasonal"
  return undefined
}
