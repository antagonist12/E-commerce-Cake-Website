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

type ApiErrorDialogProps = {
  /**
   * The text to show, from `getApiErrorDetails(error).message` (`lib/api/errors.ts`), the one
   * source of error texts. A plain string, so server components can pass it too (an `ApiError`
   * object can't be sent from the server to this client component).
   */
  message: string
  /**
   * Show TRY AGAIN (default true). Page sections keep it: it renders the section again. The cart
   * turns it off: repeating Add to Cart on its own could add the item twice, so the visitor
   * simply clicks the button again.
   */
  canTryAgain?: boolean
  /** Called when the popup closes (CLOSE, Escape), e.g. to clear the cart error. */
  onClose?: () => void
}

/**
 * The popup shown when an API request failed. It opens on its own as soon as it is rendered.
 * Used by page sections instead of their content (Home "Our Signature Cakes", the Shop grid,
 * Product detail) and, with `canTryAgain={false}`, by the cart, Login, Register and checkout for
 * errors the visitor can't fix (server error, too many requests, no network).
 *
 * - TRY AGAIN: `router.refresh()` asks the server to render the page again, so the section
 *   calls the API again (errors are never cached, so this really sends a new request). The popup
 *   stays open while that runs: if it works, the section replaces the popup with the cards; if it
 *   fails again, the popup is still there with the message.
 * - CLOSE: only closes the popup. The section stays empty (no title, no cards).
 *
 * A client component because the buttons need click handlers and the router.
 */
export function ApiErrorDialog({ message, canTryAgain = true, onClose }: ApiErrorDialogProps) {
  const [isOpen, setIsOpen] = useState(true)
  // isRetrying is true while the page is being rendered again after TRY AGAIN.
  const [isRetrying, startRetry] = useTransition()
  const router = useRouter()

  function handleTryAgain(event: MouseEvent) {
    // AlertDialogAction closes the popup by default; keep it open until the new render arrives.
    event.preventDefault()
    startRetry(() => router.refresh())
  }

  function handleOpenChange(open: boolean) {
    setIsOpen(open)
    if (!open) onClose?.()
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={handleOpenChange}>
      <AlertDialogContent variant="flat">
        {/* No visible title in the design, but screen readers still need a name for the popup. */}
        <AlertDialogTitle className={styles.title}>Error</AlertDialogTitle>
        <AlertDialogDescription className={styles.message}>{message}</AlertDialogDescription>

        <AlertDialogFooter variant="flat">
          <AlertDialogCancel variant="text" size="cta">
            Close
          </AlertDialogCancel>
          {canTryAgain && (
            <AlertDialogAction
              variant="primary"
              size="cta"
              disabled={isRetrying}
              onClick={handleTryAgain}
            >
              {isRetrying ? "Trying again..." : "Try again"}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
