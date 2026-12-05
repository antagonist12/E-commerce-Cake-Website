"use client"

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"

import { ApiError } from "@/lib/api/client"
import {
  addCartLine,
  createCart,
  getCart,
  removeCartLine,
  updateCartLine,
} from "@/lib/api/cart/cart"
import type { Cart, CartLine, CartLineChanges, NewCartLine } from "@/lib/cart/cart.types"

import { readSavedCartId, saveCartId } from "./CartProvider.utils"

type CartContextValue = {
  /** Id of the current cart (with its "?key=..."), or null when there is no cart yet. */
  cartId: string | null
  items: CartLine[]
  /** Subtotal from the API, in thousands of rupiah. 0 for an empty cart. */
  subtotal: number
  isOpen: boolean
  /** True while a cart request is running (loading the saved cart, add, update or remove). */
  isPending: boolean
  /** The last cart request that failed, shown as a popup until `dismissError()`. */
  error: unknown
  /** Adds a line. Resolves to true when the API accepted it, false when it failed. */
  addItem: (line: NewCartLine) => Promise<boolean>
  /** Saves an edit (quantity and notes) to one line. Resolves to true when it worked. */
  updateLine: (id: string, changes: CartLineChanges) => Promise<boolean>
  /** Removes one line. Resolves to true when it worked. */
  removeItem: (id: string) => Promise<boolean>
  /**
   * Forgets the cart after checkout: the id leaves localStorage and the panel shows an empty
   * cart. The next Add to Cart creates a new cart.
   */
  clearCart: () => void
  dismissError: () => void
  openCart: () => void
  closeCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

type CartProviderProps = {
  children: ReactNode
}

/**
 * Holds the cart for the whole site: its lines, subtotal and whether the cart panel is open.
 * Wraps the page in the root layout, so the navbar, the product page and the cart panel all
 * read and change the same cart through `useCart()`.
 *
 * The cart lives in the Natron API; this provider calls it from the browser (`lib/api/cart`).
 * - The cart id is kept in localStorage ("cartId"), so the cart is still there after a reload.
 * - On page load, a saved id is used to get the cart. If the API no longer knows it, the id is
 *   forgotten and the cart starts empty.
 * - After every call the cart is replaced by what the API sent back. Nothing is changed on the
 *   screen before the API answers (no guessing), so the cart always matches the API.
 * - A failed call keeps the cart as it was and sets `error` (the cart panel shows a popup).
 */
export function CartProvider({ children }: CartProviderProps) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const [error, setError] = useState<unknown>(null)
  // The current cart id, also readable inside callbacks without waiting for a re-render.
  const cartIdRef = useRef<string | null>(null)

  /**
   * Runs one cart request: marks the cart as busy, and on success stores the returned cart (and
   * its id). On failure keeps the cart as it was and remembers the error for the popup.
   */
  async function runRequest(request: () => Promise<Cart | null>): Promise<boolean> {
    setPendingCount((count) => count + 1)
    try {
      const nextCart = await request()
      cartIdRef.current = nextCart?.id ?? null
      saveCartId(cartIdRef.current)
      setCart(nextCart)
      return true
    } catch (requestError) {
      setError(requestError)
      return false
    } finally {
      setPendingCount((count) => count - 1)
    }
  }

  // Page load: bring back the saved cart, if there is one.
  useEffect(() => {
    const savedId = readSavedCartId()
    if (!savedId) return

    cartIdRef.current = savedId
    // This effect syncs with outside systems (localStorage and the API). Marking the cart as busy
    // straight away is on purpose: Add to Cart waits until the saved cart is back.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void runRequest(async () => {
      try {
        // null = the API no longer has this cart: start empty (runRequest forgets the id).
        return await getCart(savedId)
      } catch (loadError) {
        // 400 = the saved id is not a valid cart id: also start empty, without a popup.
        if (loadError instanceof ApiError && loadError.status === 400) return null
        throw loadError
      }
    })
    // Empty list: runs once, on the first render in the browser.
  }, [])

  const value: CartContextValue = {
    cartId: cart?.id ?? null,
    items: cart?.lines ?? [],
    subtotal: cart?.subtotal ?? 0,
    isOpen,
    isPending: pendingCount > 0,
    error,
    // No cart yet: create one with this first line. Otherwise add the line to the saved cart.
    // An expired saved cart needs nothing extra: the API then returns a new cart with a new id,
    // and runRequest saves that id (see addCartLine). No popup, no reload.
    addItem: (line) =>
      runRequest(() => {
        const cartId = cartIdRef.current
        return cartId ? addCartLine(cartId, line) : createCart(line)
      }),
    updateLine: (id, changes) =>
      runRequest(() => updateCartLine(requireCartId(cartIdRef.current), id, changes)),
    removeItem: (id) => runRequest(() => removeCartLine(requireCartId(cartIdRef.current), id)),
    clearCart: () => {
      cartIdRef.current = null
      saveCartId(null)
      setCart(null)
    },
    dismissError: () => setError(null),
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/** Edit and remove only exist for lines of a loaded cart, so the id is always there. */
function requireCartId(cartId: string | null) {
  if (!cartId) throw new Error("No cart to change")
  return cartId
}

/** The shared cart. Only works inside <CartProvider> (the root layout). */
export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error("useCart must be used inside <CartProvider>")
  return cart
}
