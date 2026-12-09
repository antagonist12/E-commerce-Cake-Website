"use client"

import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Same look as the 404 page, so its styles are shared.
import { styles } from "../NotFoundScreen/NotFoundScreen.styles"

type ComingSoonScreenProps = {
  /** The page's own name, e.g. "Terms of Service"; "Coming soon" when it has none. */
  title?: string
}

/**
 * Stands in for pages not built yet. Same look as the 404 page; BACK returns to the previous
 * page (Home if none). It only says the page is not ready.
 */
export function ComingSoonScreen({ title = "Coming soon" }: ComingSoonScreenProps) {
  const router = useRouter()

  function goBack() {
    if (window.history.length > 1) router.back()
    else router.push("/")
  }

  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <h1 className={cn(styles.title, styles.titleDesktop)}>{title}</h1>
      <p className={styles.message}>We&apos;re still baking this page. Check back soon.</p>
      <Button variant="primary" size="cta" className={styles.button} onClick={goBack}>
        Back
      </Button>
    </div>
  )
}
