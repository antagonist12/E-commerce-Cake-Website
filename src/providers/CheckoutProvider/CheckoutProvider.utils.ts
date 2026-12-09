/* The "checkout pending" note (sessionStorage) that carries the delivery details through Login. */

/** The note being there is the "checkout pending" flag. */
const PENDING_CHECKOUT_KEY = "pendingCheckout"

export type PendingCheckout = {
  /** "YYYY-MM-DD". */
  deliveryDate: string
  timeSlotId: string
  /** Digits only. */
  phone: string
  address: string
}

export function savePendingCheckout(pending: PendingCheckout) {
  try {
    window.sessionStorage.setItem(PENDING_CHECKOUT_KEY, JSON.stringify(pending))
  } catch {
    // Storage is blocked: login still works, only the auto-continue is lost.
  }
}

/** Read and deleted in one step, so its checkout runs once (also under Strict Mode). */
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
    if (!isComplete) return null
    // A note saved before the address existed has none: the visitor types it again.
    return {
      ...(pending as PendingCheckout),
      address: typeof pending.address === "string" ? pending.address : "",
    }
  } catch {
    return null
  }
}

/**
 * Login with `?redirect=` set to the current page.
 *
 * @example getLoginUrl() // on /products/donuts: "/login?redirect=%2Fproducts%2Fdonuts"
 */
export function getLoginUrl() {
  const currentPath = window.location.pathname + window.location.search
  return `/login?redirect=${encodeURIComponent(currentPath)}`
}
