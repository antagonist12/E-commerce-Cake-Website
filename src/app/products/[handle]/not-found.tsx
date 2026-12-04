import { ProductNotFoundScreen } from "@/screens/ProductNotFoundScreen/ProductNotFoundScreen"

/**
 * Shown when `notFound()` is called for /products/[handle], i.e. the API has no product with
 * that handle.
 */
export default function ProductNotFound() {
  return <ProductNotFoundScreen />
}
