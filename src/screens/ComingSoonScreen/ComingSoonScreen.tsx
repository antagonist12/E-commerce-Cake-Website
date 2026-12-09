import { NotFoundScreen } from "@/screens/NotFoundScreen/NotFoundScreen"

type ComingSoonScreenProps = {
  /** The page's own name, e.g. "Terms & Conditions"; "Coming soon" when it has none yet. */
  title?: string
}

/**
 * Stands in for pages that are not built yet (Group Order, FAQ, Forgot Password, Terms, Privacy).
 * The same look as the 404 page (`NotFoundScreen`), with a button back to Home. No text here
 * claims anything about the page: it only says it is not ready.
 */
export function ComingSoonScreen({ title = "Coming soon" }: ComingSoonScreenProps) {
  return (
    <NotFoundScreen
      title={title}
      message="We're still baking this page. Check back soon."
      linkHref="/"
      linkLabel="Back to Home"
    />
  )
}
