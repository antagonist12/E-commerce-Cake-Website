import type { Metadata } from "next"

import { ProductDetailScreen } from "@/screens/ProductDetailScreen/ProductDetailScreen"

export const metadata: Metadata = {
  title: "Product | Union Bakery",
}

/**
 * Product detail page, e.g. /products/red-velvet-cake.
 * `handle` is the product slug (as in Shopify). For now every handle shows the same
 * placeholder product; the API phase looks the product up by its handle.
 */
export default function ProductDetailPage() {
  return <ProductDetailScreen />
}
