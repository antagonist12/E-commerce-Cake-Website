import { NotFoundScreen } from "@/screens/NotFoundScreen/NotFoundScreen"

/**
 * Shown when `notFound()` is called for /products/[handle], i.e. the API has no product with
 * that handle.
 */
export default function ProductNotFound() {
  return (
    <NotFoundScreen
      title="Product not found"
      message="This cake may have been removed or the link is wrong. Have a look at our other cakes."
      linkHref="/shop"
      linkLabel="Back to Shop"
    />
  )
}
