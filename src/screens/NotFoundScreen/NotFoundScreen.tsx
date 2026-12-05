import Link from "next/link"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { styles } from "./NotFoundScreen.styles"

type NotFoundScreenProps = {
  title: string
  message: string
  /** Where the button goes, e.g. "/shop". */
  linkHref: string
  linkLabel: string
}

/**
 * A "not found" page: a title, a short message and one button. Used for unknown URLs
 * (`app/not-found.tsx`) and unknown products (`app/products/[handle]/not-found.tsx`). Not in
 * Figma; the title and button use the same styles as the Shop title and the site's primary
 * buttons, and every color comes from the theme tokens, so it works in light and dark.
 */
export function NotFoundScreen({ title, message, linkHref, linkLabel }: NotFoundScreenProps) {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <h1 className={cn(styles.title, styles.titleDesktop)}>{title}</h1>
      <p className={styles.message}>{message}</p>
      <Button asChild variant="primary" size="cta" className={styles.button}>
        <Link href={linkHref}>{linkLabel}</Link>
      </Button>
    </div>
  )
}
