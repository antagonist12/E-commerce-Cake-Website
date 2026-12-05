"use client"

import { useRef, useState } from "react"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { getApiErrorDetails } from "@/lib/api/errors"
import { cn } from "@/lib/utils"
import { useCart } from "@/providers/CartProvider/CartProvider"
import { useCheckout } from "@/providers/CheckoutProvider/CheckoutProvider"

import { styles } from "./CartDrawer.styles"
import { useIsDesktop } from "./CartDrawer.utils"
import { CartView } from "./components/CartView/CartView"
import { DeliveryView } from "./components/DeliveryView/DeliveryView"
import { EditLineView } from "./components/EditLineView/EditLineView"

/** Which view the panel shows. */
type DrawerView = { name: "cart" } | { name: "edit"; lineId: string } | { name: "delivery" }

/**
 * The cart, as a panel over the page. Desktop: slides in from the right (Figma "Add to Cart",
 * 1440). Mobile: comes up from the bottom and fills the screen (Figma "Add to Cart", 360).
 *
 * Rendered once in the root layout. The lines and whether it is open come from the shared cart
 * (`useCart()`), so the navbar CART button and Add to Cart on the product page can open it.
 * This file is only the shell: the panel itself and which view it shows (the cart, Edit Cart
 * for one line, or the delivery form). The views live in `./components/`.
 * Closing the panel always goes back to the cart.
 *
 * While checkout runs (`useCheckout().isCheckingOut`) the panel shows the Delivery view and is
 * locked: it cannot be closed (X, overlay click, Esc) and every button and field is disabled
 * until the API answers. A checkout that starts by itself after Login also opens it here.
 *
 * It also shows the cart's error popup (message + CLOSE) whenever a cart request fails, even when
 * the panel is closed (e.g. Add to Cart on the product page). The popup has no TRY AGAIN: the
 * visitor repeats the action themselves.
 */
export function CartDrawer() {
  const isDesktop = useIsDesktop()
  const {
    items,
    subtotal,
    currencyCode,
    isOpen,
    isPending,
    isSyncing,
    error,
    openCart,
    closeCart,
    updateLine,
    removeItem,
    dismissError,
  } = useCart()
  const { isCheckingOut, popupMessage: checkoutPopupMessage, dismissPopup } = useCheckout()
  const [view, setView] = useState<DrawerView>({ name: "cart" })

  // React's "adjust state when a prop changes" pattern (no effect needed):
  // - the panel closed, by any route (X, overlay, or after checkout): next time it opens on the cart;
  // - a checkout started (also the automatic one after Login): show the Delivery view.
  const [seen, setSeen] = useState({ isOpen, isCheckingOut })
  if (seen.isOpen !== isOpen || seen.isCheckingOut !== isCheckingOut) {
    setSeen({ isOpen, isCheckingOut })
    if (!isOpen) setView({ name: "cart" })
    else if (isCheckingOut) setView({ name: "delivery" })
  }
  // Cart buttons wait for both cart requests and a running checkout.
  const isBusy = isPending || isCheckingOut
  // Whatever had the focus when the panel opened (see returnFocusToOpener).
  const openerRef = useRef<HTMLElement | null>(null)

  const editingLine =
    view.name === "edit" ? items.find((line) => line.id === view.lineId) : undefined

  function handleOpenChange(open: boolean) {
    if (open) openCart()
    // Locked while the order is placed (the X is disabled too; this also covers overlay and Esc).
    else if (!isCheckingOut) closeCart()
  }

  /**
   * The panel is opened from several places (CART in the navbar, VIEW CART in a toast), not
   * through a Radix trigger, so Radix does not know where to put the focus back. The element
   * that had focus when the panel opened is kept, and gets the focus again when it closes.
   */
  function rememberOpener() {
    const active = document.activeElement
    openerRef.current = active instanceof HTMLElement ? active : null
  }

  function returnFocusToOpener(event: Event) {
    const opener = openerRef.current
    // Gone (e.g. the toast with VIEW CART has closed): let Radix do its default.
    if (!opener?.isConnected) return
    event.preventDefault()
    opener.focus()
  }

  /** Stops Radix from closing the panel by Esc or a click outside while checkout runs. */
  function blockWhileCheckingOut(event: Event) {
    if (isCheckingOut) event.preventDefault()
  }

  function renderView() {
    if (editingLine) {
      return (
        <EditLineView
          // A new key resets the quantity when another line is opened.
          key={editingLine.id}
          line={editingLine}
          isPending={isBusy}
          onBack={() => setView({ name: "cart" })}
          // Back to the cart only once the API saved it; on error the edit stays open.
          onUpdate={async (changes) => {
            const isSaved = await updateLine(editingLine.id, changes)
            if (isSaved) setView({ name: "cart" })
          }}
        />
      )
    }
    if (view.name === "delivery") {
      return <DeliveryView onBack={() => setView({ name: "cart" })} />
    }
    return (
      <CartView
        lines={items}
        subtotal={subtotal}
        currencyCode={currencyCode}
        isPending={isBusy}
        isCheckingOut={isCheckingOut}
        isSyncing={isSyncing}
        onEdit={(lineId) => setView({ name: "edit", lineId })}
        onRemove={removeItem}
        onChooseDelivery={() => setView({ name: "delivery" })}
      />
    )
  }

  return (
    <>
      <Sheet open={isOpen} onOpenChange={handleOpenChange}>
        <SheetContent
          side={isDesktop ? "right" : "bottom"}
          showCloseButton={false}
          overlayClassName={styles.overlay}
          onOpenAutoFocus={rememberOpener}
          onCloseAutoFocus={returnFocusToOpener}
          onEscapeKeyDown={blockWhileCheckingOut}
          onInteractOutside={blockWhileCheckingOut}
          className={cn(styles.panel, styles.panelDesktop)}
        >
          {renderView()}
        </SheetContent>
      </Sheet>

      {/* Mounted only while there is an error, so every new error opens a fresh popup. */}
      {error != null && (
        <ApiErrorDialog
          message={getApiErrorDetails(error).message}
          canTryAgain={false}
          onClose={dismissError}
        />
      )}

      {/* Checkout errors the visitor can't fix (500, 429, no network). Over the panel, which
          stays open on Delivery with the details kept, so PROCEED can be pressed again. */}
      {checkoutPopupMessage && (
        <ApiErrorDialog message={checkoutPopupMessage} canTryAgain={false} onClose={dismissPopup} />
      )}
    </>
  )
}
