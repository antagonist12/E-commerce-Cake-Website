/*
 * What happens to the cart when the visitor logs in or out (CartProvider runs this whenever the
 * logged-in customer changes, and once on page load). Kept apart from the provider because it is
 * a longer flow of API calls and storage steps, with no React in it.
 */
import { addCartLine, getCart, updateCartBuyerIdentity } from "@/lib/api/cart/cart"
import { ApiError } from "@/lib/api/client"
import type { Cart, CartLine } from "@/lib/cart/cart.types"

import {
  readCartOwner,
  readCustomerCartId,
  readSavedCartId,
  saveCartId,
  saveCartOwner,
  saveCustomerCartId,
} from "./CartProvider.utils"

/** Toast when a guest cart could not be linked to the account after login. */
export const LINK_FAILED_MESSAGE =
  "We couldn't link your cart to your account. It will be linked at checkout."

/**
 * Pause between two /cart-line-add calls while merging. The API allows 3 calls per 5 seconds,
 * so one call every 1.7 seconds stays under it.
 */
const MERGE_PAUSE_MS = 1700

/** The logged-in customer, as far as the cart needs it. */
type CartCustomer = { id: string; email: string }

/** What the cart should show after a login change, plus an optional toast. */
export type CartSyncResult = {
  cart: Cart | null
  notice?: string
}

/**
 * Makes the active cart match who is logged in. Storage is updated along the way; the result is
 * the cart to show.
 *
 * 1. The active cart belongs to someone who is no longer logged in (logout, expired login,
 *    another account): it is put aside under their customer id and the cart starts empty, so
 *    the next person never sees it.
 * 2. Guest, or the same customer as before (e.g. a page reload): the active cart is loaded.
 * 3. A customer just logged in (the active cart, if any, is a guest cart):
 *    - no guest cart: their saved cart comes back (an expired one is forgotten);
 *    - guest cart, no saved cart: the guest cart is linked to them (update-cart-buyer-identity;
 *      if that fails, a toast says checkout will do it);
 *    - guest cart and a saved cart: the guest items are added to the saved cart one by one, and
 *      the saved cart becomes the active one.
 *
 * Errors from get-cart (500, 429, no network) are thrown; CartProvider shows its error popup.
 */
export async function syncCartWithCustomer(
  customer: CartCustomer | null,
  accessToken: string | null
): Promise<CartSyncResult> {
  let owner = readCartOwner()
  let activeId = readSavedCartId()

  // 1. Put aside the cart of someone who is no longer logged in.
  if (owner && owner !== customer?.id) {
    if (activeId) saveCustomerCartId(owner, activeId)
    saveCartId(null)
    saveCartOwner(null)
    owner = null
    activeId = null
  }

  // 2. Nothing changed hands: just load the active cart.
  if (!customer || owner === customer.id) {
    const cart = activeId ? await loadCart(activeId) : null
    if (!cart) saveCartId(null)
    return { cart }
  }

  // 3. A customer just logged in.
  const guestCart = activeId ? await loadCart(activeId) : null
  const hasGuestItems = guestCart !== null && guestCart.lines.length > 0

  const savedId = readCustomerCartId(customer.id)
  const savedCart = savedId ? await loadCart(savedId) : null

  let result: CartSyncResult
  if (!hasGuestItems) {
    result = { cart: savedCart }
  } else if (!savedCart) {
    result = await linkGuestCart(guestCart, customer, accessToken)
  } else {
    const merged = await mergeIntoSavedCart(guestCart, savedCart)
    // The saved cart had expired (the first add made a brand-new cart): link the guest cart.
    result = merged ?? (await linkGuestCart(guestCart, customer, accessToken))
  }

  // The result is now the active cart, owned by this customer; nothing is put aside any more.
  saveCartId(result.cart?.id ?? null)
  saveCartOwner(customer.id)
  saveCustomerCartId(customer.id, null)
  return result
}

/** Gets a cart; null when the API no longer has it (`cart: null`) or the id is not valid (400). */
async function loadCart(cartId: string) {
  try {
    return await getCart(cartId)
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) return null
    throw error
  }
}

/**
 * Links a guest cart to the customer who just logged in. Skipped when the cart already names
 * them. A failure is not an error for the visitor: the cart stays as it is, a toast says so, and
 * checkout links it later.
 */
async function linkGuestCart(
  guestCart: Cart,
  customer: CartCustomer,
  accessToken: string | null
): Promise<CartSyncResult> {
  if (isCartOf(guestCart, customer.email)) return { cart: guestCart }
  if (!accessToken) return { cart: guestCart, notice: LINK_FAILED_MESSAGE }

  try {
    const linked = await updateCartBuyerIdentity(guestCart.id, accessToken)
    // A token the API does not accept still gets 200 with the cart unchanged (buyer stays
    // null; checked live 5 Dec 2026), so success is checked on the returned cart.
    if (isCartOf(linked, customer.email)) return { cart: linked }
    return { cart: linked, notice: LINK_FAILED_MESSAGE }
  } catch {
    return { cart: guestCart, notice: LINK_FAILED_MESSAGE }
  }
}

/**
 * Adds every guest line to the saved cart (same size, quantity and notes), one call at a time
 * with a pause between, to stay under the rate limit.
 *
 * - Returns null when the saved cart turned out to be expired: the API then answers the first
 *   add with a new cart (new id) instead of an error. That stray cart is simply not used.
 * - A failure part way keeps the saved cart with what was added so far, silently: no toast, no
 *   popup (Adit's call). The guest lines that were not added are lost with the guest cart; there
 *   is no retry.
 */
async function mergeIntoSavedCart(
  guestCart: Cart,
  savedCart: Cart
): Promise<CartSyncResult | null> {
  let current = savedCart

  for (const [index, line] of guestCart.lines.entries()) {
    if (index > 0) await wait(MERGE_PAUSE_MS)

    let next: Cart
    try {
      next = await addCartLine(current.id, toNewLine(line))
    } catch {
      return { cart: current }
    }

    if (next.id !== current.id) {
      if (index === 0) return null
      // Expired half way (very unlikely): keep what was merged before.
      return { cart: current }
    }
    current = next
  }

  return { cart: current }
}

/** True when the cart already belongs to this customer (the cart only tells the e-mail). */
export function isCartOf(cart: Pick<Cart, "buyer">, email: string) {
  return cart.buyer !== null && cart.buyer.email.toLowerCase() === email.toLowerCase()
}

/** A cart line as a new line for another cart: same size, quantity and notes. */
function toNewLine(line: CartLine) {
  return {
    variantId: line.variantId,
    quantity: line.quantity,
    cakeWording: line.cakeWording,
    greetingCard: line.greetingCard,
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
