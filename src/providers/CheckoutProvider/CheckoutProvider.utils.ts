/*
 * The "checkout pending" note for a visitor who pressed PROCEED TO CHECKOUT while logged out.
 * It lives in sessionStorage (this tab only, gone when the tab closes), so after Login or
 * Register the checkout can carry on by itself with the same delivery details.
 */

/** Key in sessionStorage. The note being there is the "checkout pending" flag. */
const PENDING_CHECKOUT_KEY = "pendingCheckout"

/** The delivery details kept for the trip through Login. */
export type PendingCheckout = {
  /** "YYYY-MM-DD" (see `toApiDeliveryDate`). */
  deliveryDate: string
  /** Id from `DELIVERY_TIME_SLOTS`. */
  timeSlotId: string
  /** Digits only, as `useDelivery()` keeps it. */
  phone: string
}

/** Saves the note. Blocked storage is ignored: the visitor then fills in Delivery again. */
export function savePendingCheckout(pending: PendingCheckout) {
  try {
    window.sessionStorage.setItem(PENDING_CHECKOUT_KEY, JSON.stringify(pending))
  } catch {
    // Storage is blocked: login still works, only the auto-continue is lost.
  }
}

/**
 * Reads the note and deletes it in the same step, so the checkout it starts can only run once
 * (also when React runs an effect twice in Strict Mode). Null when there is no note, or when it
 * cannot be read.
 */
export function takePendingCheckout(): PendingCheckout | null {
  try {
    const saved = window.sessionStorage.getItem(PENDING_CHECKOUT_KEY)
    window.sessionStorage.removeItem(PENDING_CHECKOUT_KEY)
    if (!saved) return null

    const pending = JSON.parse(saved) as Partial<PendingCheckout>
    const isComplete =
      typeof pending.deliveryDate === "string" &&
      typeof pending.timeSlotId === "string" &&
      typeof pending.phone === "string"
    return isComplete ? (pending as PendingCheckout) : null
  } catch {
    return null
  }
}

/**
 * The Login page, with `?redirect=` set to the current page (path and query), so the visitor
 * comes back here after logging in.
 *
 * @example
 * // on /products/red-velvet-cake
 * getLoginUrl() // "/login?redirect=%2Fproducts%2Fred-velvet-cake"
 */
export function getLoginUrl() {
  const currentPath = window.location.pathname + window.location.search
  return `/login?redirect=${encodeURIComponent(currentPath)}`
}
