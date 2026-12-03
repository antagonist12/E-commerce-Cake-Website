"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

import type { CartLine, NewCartLine } from "@/lib/cart/types"

import { addLine, updateLine, type CartLineChanges } from "./CartProvider.utils"

/**
 * PLACEHOLDER cart: the two items from the Figma "Add to Cart" frame, so the cart is not empty
 * while testing. The cart state phase replaces this with the cart from the API.
 */
const PLACEHOLDER_CART_ITEMS: CartLine[] = [
  {
    id: "line-1",
    productHandle: "red-velvet-cake",
    productName: "Red Velvet Cake",
    variantId: "20cm",
    variantTitle: "20 cm",
    price: 800,
    quantity: 1,
    image: { url: "/images/home/product-placeholder.jpg", altText: "Red Velvet Cake" },
    cakeWording: "Happy Birthday!",
  },
  {
    id: "line-2",
    productHandle: "peach-oolong-cake",
    productName: "Peach Oolong Cake",
    variantId: "20cm",
    variantTitle: "20 cm",
    price: 560,
    quantity: 1,
    image: { url: "/images/home/product-placeholder.jpg", altText: "Peach Oolong Cake" },
  },
]

type CartContextValue = {
  items: CartLine[]
  isOpen: boolean
  addItem: (line: NewCartLine) => void
  /** Save an edit (quantity and notes) to one line; merges it with an identical line. */
  updateLine: (id: string, changes: CartLineChanges) => void
  removeItem: (id: string) => void
  openCart: () => void
  closeCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

type CartProviderProps = {
  children: ReactNode
}

/**
 * Holds the cart for the whole site: its lines and whether the cart panel is open.
 * Wraps the page in the root layout, so the navbar, the product page and the cart panel all
 * read and change the same cart through `useCart()`.
 *
 * Local only for now: nothing is sent to the API or saved between visits yet.
 */
export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState(PLACEHOLDER_CART_ITEMS)
  const [isOpen, setIsOpen] = useState(false)

  const value: CartContextValue = {
    items,
    isOpen,
    addItem: (line) => setItems((current) => addLine(current, line, crypto.randomUUID())),
    updateLine: (id, changes) => setItems((current) => updateLine(current, id, changes)),
    removeItem: (id) => setItems((current) => current.filter((item) => item.id !== id)),
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/** The shared cart. Only works inside <CartProvider> (the root layout). */
export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error("useCart must be used inside <CartProvider>")
  return cart
}
