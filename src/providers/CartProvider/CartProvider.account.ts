/* What happens to the cart on login, logout and page load (no React; run by CartProvider). */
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

export const LINK_FAILED_MESSAGE =
  "We couldn't link your cart to your account. It will be linked at checkout."

/** Between /cart-line-add calls while merging: the API allows about 3 calls per 5 seconds. */
const MERGE_PAUSE_MS = 1700

type CartCustomer = { id: string; email: string }

/** The cart to show, plus an optional toast. */
export type CartSyncResult = {
  cart: Cart | null
  notice?: string
}

/**
 * Makes the active cart match who is logged in: put aside, load, restore, link or merge (steps
 * below; ARCHITECTURE.md "Cart"). get-cart errors are thrown for CartProvider's popup.
 */
export async function syncCartWithCustomer(
  customer: CartCustomer | null,
  accessToken: string | null
): Promise<CartSyncResult> {
  let owner = readCartOwner()
  let activeId = readSavedCartId()

  // 1. Someone else's cart is put aside, so the next person never sees it.
  if (owner && owner !== customer?.id) {
    if (activeId) saveCustomerCartId(owner, activeId)
    saveCartId(null)
    saveCartOwner(null)
    owner = null
    activeId = null
  }

  // 2. Guest, or the same customer (e.g. a reload): load the active cart.
  if (!customer || owner === customer.id) {
    const cart = activeId ? await loadCart(activeId) : null
    if (!cart) saveCartId(null)
    return { cart }
  }

  // 3. Just logged in: restore the saved cart, or link / merge the guest cart.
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
    // null = the saved cart had expired: link the guest cart instead.
    result = merged ?? (await linkGuestCart(guestCart, customer, accessToken))
  }

  saveCartId(result.cart?.id ?? null)
  saveCartOwner(customer.id)
  saveCustomerCartId(customer.id, null)
  return result
}

/** Null when the API no longer has the cart (`cart: null`) or the id is not valid (400). */
async function loadCart(cartId: string) {
  try {
    return await getCart(cartId)
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) return null
    throw error
  }
}

/** A failure only gives a toast: checkout links the cart later. */
async function linkGuestCart(
  guestCart: Cart,
  customer: CartCustomer,
  accessToken: string | null
): Promise<CartSyncResult> {
  if (isCartOf(guestCart, customer.email)) return { cart: guestCart }
  if (!accessToken) return { cart: guestCart, notice: LINK_FAILED_MESSAGE }

  try {
    const linked = await updateCartBuyerIdentity(guestCart.id, accessToken)
    // A bad token still gets 200 with the cart unchanged, so check the buyer.
    if (isCartOf(linked, customer.email)) return { cart: linked }
    return { cart: linked, notice: LINK_FAILED_MESSAGE }
  } catch {
    return { cart: guestCart, notice: LINK_FAILED_MESSAGE }
  }
}

/**
 * Adds the guest lines to the saved cart one by one, paced for the rate limit. Null when the saved
 * cart had expired (the first add returns a new id). A failure part way keeps what was merged,
 * silently and with no retry (product decision).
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
      // Expired half way (very unlikely).
      return { cart: current }
    }
    current = next
  }

  return { cart: current }
}

/** By e-mail: the cart's buyer has no customer id. */
export function isCartOf(cart: Pick<Cart, "buyer">, email: string) {
  return cart.buyer !== null && cart.buyer.email.toLowerCase() === email.toLowerCase()
}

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
