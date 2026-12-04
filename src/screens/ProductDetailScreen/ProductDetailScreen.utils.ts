import type { ProductVariant } from "@/lib/product/product.types"

/**
 * Splits a size title into the big number and the small unit shown under it.
 *
 * @example
 * splitSizeLabel("20 cm") // { value: "20", unit: "cm" }
 * splitSizeLabel("Slice") // { value: "Slice", unit: undefined }
 */
export function splitSizeLabel(title: string): { value: string; unit?: string } {
  const match = title.match(/^(\d+)\s*(\D+)$/)
  if (!match) return { value: title }
  return { value: match[1], unit: match[2].trim() }
}

/**
 * Whether the product has sizes to choose from. A product without sizes comes from the API with
 * one variant titled "Default Title" (a Shopify convention); then the Cake Size block is hidden
 * and Add to Cart uses that one variant.
 *
 * @example
 * hasSizeChoice([{ title: "Default Title", ... }]) // false
 * hasSizeChoice([{ title: "18 cm", ... }, { title: "20 cm", ... }]) // true
 */
export function hasSizeChoice(variants: ProductVariant[]) {
  return !(variants.length === 1 && variants[0].title === "Default Title")
}
