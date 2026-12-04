import type { Metadata } from "next"

import { getProduct } from "@/lib/api/products/products"
import { ProductDetailScreen } from "@/screens/ProductDetailScreen/ProductDetailScreen"

/**
 * Browser tab title: "<Product name> | Union Bakery".
 *
 * Calls the same `getProduct` as the page. Next shares identical `fetch` calls during one page
 * render, so this does not send a second API request. If the API fails here, the page itself
 * shows the error popup; the title just falls back to a general one.
 */
export async function generateMetadata({
  params,
}: PageProps<"/products/[handle]">): Promise<Metadata> {
  const { handle } = await params

  try {
    const product = await getProduct(handle)
    return { title: `${product?.name ?? "Product not found"} | Union Bakery` }
  } catch {
    return { title: "Product | Union Bakery" }
  }
}

/**
 * Product detail page, e.g. /products/red-velvet-cake.
 * `handle` is the product slug (as in Shopify).
 *
 * In Next 16 `params` is a Promise. It is passed on as it is and awaited inside the screen's
 * `<Suspense>`: awaiting it here, outside Suspense, would make the whole page wait (and
 * `next build` stops with "uncached or runtime data accessed outside of <Suspense>").
 */
export default function ProductDetailPage({ params }: PageProps<"/products/[handle]">) {
  return <ProductDetailScreen params={params} />
}
