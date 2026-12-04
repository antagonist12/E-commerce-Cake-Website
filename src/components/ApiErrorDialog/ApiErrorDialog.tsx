"use client"

import { useState, useTransition, type MouseEvent } from "react"
import { useRouter } from "next/navigation"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { styles } from "./ApiErrorDialog.styles"
import { getApiErrorMessage } from "./ApiErrorDialog.utils"

type ApiErrorDialogProps = {
  /** HTTP status of the failed request (429 gets its own message); undefined for other errors. */
  status?: number
}

/**
 * The popup a section shows instead of its content when its API request failed (Home "Our
 * Signature Cakes" and the Shop product grid). It opens on its own as soon as it is rendered.
 *
 * - TRY AGAIN: `router.refresh()` asks the server to render the page again, so the section
 *   calls the API again (errors are never cached, so this really sends a new request). The popup
 *   stays open while that runs: if it works, the section replaces the popup with the cards; if it
 *   fails again, the popup is still there with the message.
 * - CLOSE: only closes the popup. The section stays empty (no title, no cards).
 *
 * A client component because the buttons need click handlers and the router.
 */
export function ApiErrorDialog({ status }: ApiErrorDialogProps) {
  const [isOpen, setIsOpen] = useState(true)
  // isRetrying is true while the page is being rendered again after TRY AGAIN.
  const [isRetrying, startRetry] = useTransition()
  const router = useRouter()

  function handleTryAgain(event: MouseEvent) {
    // AlertDialogAction closes the popup by default; keep it open until the new render arrives.
    event.preventDefault()
    startRetry(() => router.refresh())
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent variant="flat">
        {/* No visible title in the design, but screen readers still need a name for the popup. */}
        <AlertDialogTitle className={styles.title}>Error</AlertDialogTitle>
        <AlertDialogDescription className={styles.message}>
          {getApiErrorMessage(status)}
        </AlertDialogDescription>

        <AlertDialogFooter variant="flat">
          <AlertDialogCancel variant="text" size="cta">
            Close
          </AlertDialogCancel>
          <AlertDialogAction
            variant="primary"
            size="cta"
            disabled={isRetrying}
            onClick={handleTryAgain}
          >
            {isRetrying ? "Trying again..." : "Try again"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
