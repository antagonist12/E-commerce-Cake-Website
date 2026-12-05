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

/** "Nobody logged in" where a customer id is expected. */
const GUEST_KEY = "guest"

type CartContextValue = {
  /** With its "?key=..."; null before the first Add to Cart. */
  cartId: string | null
  items: CartLine[]
  /** In thousands of rupiah. */
  subtotal: number
  currencyCode: string
  isOpen: boolean
  /** A cart request is running, or `isSyncing`. */
  isPending: boolean
  /** The cart is following a login change (page load, login, logout); see CartProvider.account. */
  isSyncing: boolean
  /** Null for a guest cart or no cart. */
  buyer: CartBuyer | null
  /** The last failed request, shown as a popup until `dismissError()`. */
  error: unknown
  /** add/update/remove resolve to true when the API accepted the change. */
  addItem: (line: NewCartLine) => Promise<boolean>
  updateLine: (id: string, changes: CartLineChanges) => Promise<boolean>
  removeItem: (id: string) => Promise<boolean>
  /** After checkout: forget the cart; the next Add to Cart creates a new one. */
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
 * The site's cart (the API's cart, id in localStorage) and the cart panel state. No optimistic
 * updates: the screen always shows what the API sent back. See ARCHITECTURE.md "Cart".
 */
export function CartProvider({ children }: CartProviderProps) {
  const { customer, accessToken, isLoading: isAuthLoading } = useAuth()
  const [cart, setCart] = useState<Cart | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const [error, setError] = useState<unknown>(null)
  // Readable in callbacks before the re-render.
  const cartIdRef = useRef<string | null>(null)
  // Customer id of the active cart (null = guest), saved with every new cart id.
  const ownerRef = useRef<string | null>(null)

  /** Stores the returned cart on success; on failure keeps the cart and sets `error`. */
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

  // ── Who owns the cart: it follows every login change (`syncCartWithCustomer`) ──────────
  const customerKey = customer?.id ?? GUEST_KEY
  const [syncedFor, setSyncedFor] = useState<string | undefined>(undefined)
  // Stops Strict Mode's second effect run from starting the same sync twice.
  const startedForRef = useRef<string | undefined>(undefined)
  // Syncs run one after the other (e.g. a quick login then logout).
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
    // Wait for the saved login, so a page load is not mistaken for a logout.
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
    // An expired cart needs nothing extra: the API returns a new one (see addCartLine).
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

/** Created with the token when logged in; a rejected token falls back to a guest cart. */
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
  if (!guestCart) throw new Error("The API did not create a cart")
  return guestCart
}

function requireCartId(cartId: string | null) {
  if (!cartId) throw new Error("No cart to change")
  return cartId
}

export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error("useCart must be used inside <CartProvider>")
  return cart
}
