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
 * A "not found" page: a title, a short message and one button, for unknown URLs and products
 * (`app/not-found.tsx`, `app/products/[handle]/not-found.tsx`). Not in Figma; it uses the Shop
 * title and primary button styles and theme tokens only, so it works in light and dark.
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
