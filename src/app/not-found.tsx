import type { Metadata } from "next"

import { NotFoundScreen } from "@/screens/NotFoundScreen/NotFoundScreen"

export const metadata: Metadata = {
  title: "Page not found | Union Bakery",
}

/**
 * The 404 page for any URL the site does not have (e.g. /cakes). Rendered inside the root layout,
 * so the navbar and footer stay.
 */
export default function NotFound() {
  return (
    <NotFoundScreen
      title="Page not found"
      message="The page you are looking for doesn't exist or has moved."
      linkHref="/"
      linkLabel="Back to Home"
    />
  )
}
