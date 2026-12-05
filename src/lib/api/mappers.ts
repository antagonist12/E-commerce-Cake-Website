/*
 * Small mapping helpers shared by the services in `lib/api/` (products and cart), so the same API
 * value always turns into the same app value.
 */

import { DEFAULT_CURRENCY_CODE } from "@/lib/price"

/** Shown when a product has no photo. */
export const FALLBACK_IMAGE_URL = "/images/home/product-placeholder.jpg"

/**
 * "850000.0" (full rupiah, text) → 850 (thousands, number), as the design shows prices.
 *
 * @example
 * toThousands("850000.0") // 850
 */
export function toThousands(amount: string | number) {
  return Number(amount) / 1000
}

/**
 * The currency of an API price ({ amount, currencyCode }), or "IDR" when the API leaves it out.
 *
 * @example
 * toCurrencyCode({ amount: "850000.0", currencyCode: "IDR" }) // "IDR"
 * toCurrencyCode(undefined) // "IDR"
 */
export function toCurrencyCode(money: { currencyCode?: string } | undefined) {
  return money?.currencyCode || DEFAULT_CURRENCY_CODE
}

/**
 * Sizes come as a bare number of centimetres ("24"); the site shows "24 cm". Anything else
 * ("Slice", "Default Title") is kept as it is.
 *
 * @example
 * toSizeTitle("24") // "24 cm"
 * toSizeTitle("Slice") // "Slice"
 */
export function toSizeTitle(title: string) {
  return /^\d+$/.test(title) ? `${title} cm` : title
}

/**
 * The variant title Shopify gives a product that has no sizes. The product page hides the Cake
 * Size block for it and the cart shows no size.
 */
export const NO_SIZE_TITLE = "Default Title"
