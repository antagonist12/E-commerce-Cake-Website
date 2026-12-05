"use client"

import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { toast } from "sonner"

import { ApiError } from "@/lib/api/client"
import { addCartLine, createCart, removeCartLine, updateCartLine } from "@/lib/api/cart/cart"
import type { Cart, CartBuyer, CartLine, CartLineChanges, NewCartLine } from "@/lib/cart/cart.types"
import { DEFAULT_CURRENCY_CODE } from "@/lib/price"
import { useAuth } from "@/providers/AuthProvider/AuthProvider"

import { syncCartWithCustomer } from "./CartProvider.account"
import { saveCartId, saveCartOwner } from "./CartProvider.utils"

/** Stands for "nobody logged in" where a customer id is expected. */
const GUEST_KEY = "guest"

type CartContextValue = {
  /** Id of the current cart (with its "?key=..."), or null when there is no cart yet. */
  cartId: string | null
  items: CartLine[]
  /** Subtotal from the API, in thousands of rupiah. 0 for an empty cart. */
  subtotal: number
  /** Currency of the subtotal from the API ("IDR" for an empty cart). */
  currencyCode: string
  isOpen: boolean
  /**
   * True while a cart request is running (loading the saved cart, add, update or remove), and
   * while the cart is being matched to a new login (see `isSyncing`).
   */
  isPending: boolean
  /**
   * True while the cart is being put aside, brought back, linked or merged after a page load,
   * login, register or logout. The cart panel shows "Updating your cart..." meanwhile.
   */
  isSyncing: boolean
  /** Who the cart belongs to (from the API); null for a guest cart or no cart. */
  buyer: CartBuyer | null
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
 * - Each customer has their own cart in this browser: on logout it is put aside, on login it
 *   comes back, and a guest cart is linked or merged (`CartProvider.account.ts`). This also
 *   runs on page load (where it simply loads the saved cart; an expired one is forgotten).
 * - After every call the cart is replaced by what the API sent back. Nothing is changed on the
 *   screen before the API answers (no guessing), so the cart always matches the API.
 * - A failed call keeps the cart as it was and sets `error` (the cart panel shows a popup).
 */
export function CartProvider({ children }: CartProviderProps) {
  // AuthProvider wraps CartProvider in the root layout, so the login is known here.
  const { customer, accessToken, isLoading: isAuthLoading } = useAuth()
  const [cart, setCart] = useState<Cart | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const [error, setError] = useState<unknown>(null)
  // The current cart id, also readable inside callbacks without waiting for a re-render.
  const cartIdRef = useRef<string | null>(null)
  // The customer id the active cart belongs to (null = guest), saved with every new cart id.
  const ownerRef = useRef<string | null>(null)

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
      saveCartOwner(nextCart ? ownerRef.current : null)
      setCart(nextCart)
      return true
    } catch (requestError) {
      setError(requestError)
      return false
    } finally {
      setPendingCount((count) => count - 1)
    }
  }

  // ── Who owns the cart ───────────────────────────────────────────────────────────────
  // The cart follows the login: on page load and after every login, register or logout the
  // active cart is put aside, brought back, linked or merged (`syncCartWithCustomer`).
  const customerKey = customer?.id ?? GUEST_KEY
  // Which login the shown cart was last synced for; undefined until the first sync is done.
  const [syncedFor, setSyncedFor] = useState<string | undefined>(undefined)
  // The login the last started sync was for, so React running an effect twice (Strict Mode)
  // does not start it twice.
  const startedForRef = useRef<string | undefined>(undefined)
  // Syncs run one after the other (e.g. a quick login then logout), never at the same time.
  const syncQueueRef = useRef<Promise<unknown>>(Promise.resolve())
  const isSyncing = syncedFor !== customerKey

  const syncWithLogin = useEffectEvent(() => {
    const key = customerKey
    const syncFor = customer ? { id: customer.id, email: customer.email } : null
    const token = accessToken

    syncQueueRef.current = syncQueueRef.current.then(async () => {
      await runRequest(async () => {
        const { cart: nextCart, notice } = await syncCartWithCustomer(syncFor, token)
        if (notice) toast(notice)
        ownerRef.current = syncFor?.id ?? null
        return nextCart
      })
      setSyncedFor(key)
    })
  })

  useEffect(() => {
    // Wait until the saved login has been checked, so a page load is not mistaken for a logout.
    if (isAuthLoading || startedForRef.current === customerKey) return
    startedForRef.current = customerKey
    syncWithLogin()
  }, [isAuthLoading, customerKey])

  const value: CartContextValue = {
    cartId: cart?.id ?? null,
    items: cart?.lines ?? [],
    subtotal: cart?.subtotal ?? 0,
    currencyCode: cart?.currencyCode ?? DEFAULT_CURRENCY_CODE,
    isOpen,
    isPending: pendingCount > 0 || isSyncing,
    isSyncing,
    buyer: cart?.buyer ?? null,
    error,
    // No cart yet: create one with this first line. Otherwise add the line to the saved cart.
    // An expired saved cart needs nothing extra: the API then returns a new cart with a new id,
    // and runRequest saves that id (see addCartLine). No popup, no reload.
    addItem: (line) =>
      runRequest(() => {
        const cartId = cartIdRef.current
        return cartId ? addCartLine(cartId, line) : createFirstCart(line, accessToken)
      }),
    updateLine: (id, changes) =>
      runRequest(() => updateCartLine(requireCartId(cartIdRef.current), id, changes)),
    removeItem: (id) => runRequest(() => removeCartLine(requireCartId(cartIdRef.current), id)),
    clearCart: () => {
      cartIdRef.current = null
      saveCartId(null)
      saveCartOwner(null)
      setCart(null)
    },
    dismissError: () => setError(null),
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/**
 * The very first Add to Cart. Logged in: the cart is created with the token, so it belongs to
 * the customer. If the API does not accept the token (an old cookie: it answers `data: null`, or
 * a 401 / code 6), the cart is created once more without it, so a stale login never stops Add to
 * Cart. Checkout links the cart to the customer again anyway (`updateCartBuyerIdentity`).
 */
async function createFirstCart(line: NewCartLine, accessToken: string | null): Promise<Cart> {
  if (accessToken) {
    try {
      const cart = await createCart(line, accessToken)
      if (cart) return cart
    } catch (error) {
      const isTokenRejected =
        error instanceof ApiError && (error.status === 401 || error.code === 6)
      if (!isTokenRejected) throw error
    }
  }

  const guestCart = await createCart(line)
  // Without a token the API always makes a cart; if not, show the usual error popup.
  if (!guestCart) throw new Error("The API did not create a cart")
  return guestCart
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
