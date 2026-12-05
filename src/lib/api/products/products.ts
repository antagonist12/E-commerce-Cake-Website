import { cacheLife, cacheTag } from "next/cache"

import type { Product, ProductSummary, ProductVariant } from "@/lib/product/product.types"

import { apiFetch } from "../client"
import { FALLBACK_IMAGE_URL, toCurrencyCode, toSizeTitle, toThousands } from "../mappers"
import type { ApiProductDetail, ApiProductListItem } from "./products.response"

/**
 * Seconds. Short enough for price/stock changes to show quickly, long enough to stay under the
 * API's rate limit (about 3 requests per second). See ARCHITECTURE.md "Data flows".
 */
const PRODUCTS_CACHE_LIFE = { stale: 30, revalidate: 30, expire: 600 }

/** All products (GET /all-products), cached and shared by every visitor. Errors are not cached. */
export async function getProducts(): Promise<ProductSummary[]> {
  "use cache"
  cacheLife(PRODUCTS_CACHE_LIFE)
  cacheTag("products")

  const items = await apiFetch<ApiProductListItem[]>("/all-products")
  return items.map(toProductSummary)
}

/** One product (GET /product/:slug), cached per handle. Null when the API answers `data: null`. */
export async function getProduct(handle: string): Promise<Product | null> {
  "use cache"
  cacheLife(PRODUCTS_CACHE_LIFE)
  cacheTag("products")

  // The handle comes from the URL: keep "/" or "?" from changing the API path.
  const item = await apiFetch<ApiProductDetail | null>(`/product/${encodeURIComponent(handle)}`)
  return item ? toProduct(item, handle) : null
}

/**
 * API list item → `ProductSummary`. Prices "850000.0" → 850 (thousands). `isPackaging`, `isPO`
 * and `metafield` are in the docs but not in the live data yet, so they default to off.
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
 * API detail → `Product`. The detail response has no handle (taken from the URL) and no badges;
 * `price` is the lowest variant price.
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
    // All sizes share a currency.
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

/** A yes/no metafield. A guess: the docs only show null so far. */
function isMetafieldOn(metafield: { value: string } | null | undefined) {
  return Boolean(metafield?.value) && metafield?.value !== "false"
}

/** One badge per card; Pre-Order wins because it changes when the cake can be had. */
function toBadge(item: ApiProductListItem) {
  if (isMetafieldOn(item.isPO)) return "Pre-Order"
  if (item.bestseller) return "Best Seller"
  if (item.seasonal) return "Seasonal"
  return undefined
}
