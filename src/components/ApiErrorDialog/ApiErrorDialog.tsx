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
  /** From `getApiErrorDetails`. A string, because server components can't pass an `ApiError`. */
  message: string
  /** TRY AGAIN re-renders the page. Off for actions (e.g. Add to Cart) that could run twice. */
  canTryAgain?: boolean
  onClose?: () => void
}

/**
 * Opens as soon as it renders. TRY AGAIN calls `router.refresh()` and stays open until the new
 * render replaces it; CLOSE leaves the section empty.
 */
export function ApiErrorDialog({ message, canTryAgain = true, onClose }: ApiErrorDialogProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [isRetrying, startRetry] = useTransition()
  const router = useRouter()

  function handleTryAgain(event: MouseEvent) {
    // AlertDialogAction closes by default; keep it open until the new render arrives.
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
        {/* No visible title in the design, but screen readers need a name. */}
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
