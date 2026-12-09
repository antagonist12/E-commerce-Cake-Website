"use client"

import { useRef, useState, type ReactNode } from "react"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { getApiErrorDetails } from "@/lib/api/errors"
import { cn } from "@/lib/utils"
import { useCountUp } from "@/lib/utils/useCountUp"
import { useCart } from "@/providers/CartProvider/CartProvider"
import { useCheckout } from "@/providers/CheckoutProvider/CheckoutProvider"

import { styles } from "./CartDrawer.styles"
import { useIsDesktop } from "./CartDrawer.utils"
import { CartView } from "./components/CartView/CartView"
import { DeliveryView } from "./components/DeliveryView/DeliveryView"
import { EditLineView } from "./components/EditLineView/EditLineView"

type CartDrawerProps = {
  /** Under SHOP NOW in the empty cart: a server-rendered list from the layout. */
  emptySuggestions?: ReactNode
}

type DrawerView = { name: "cart" } | { name: "edit"; lineId: string } | { name: "delivery" }

/**
 * The cart panel shell (views in `./components/`). Locked on Delivery while checkout runs.
 * Also shows cart error popups while the panel is closed.
 */
export function CartDrawer({ emptySuggestions }: CartDrawerProps) {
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

  // Adjust state on prop change (no effect): closed → reopen on the cart; checkout → Delivery.
  const [seen, setSeen] = useState({ isOpen, isCheckingOut })
  if (seen.isOpen !== isOpen || seen.isCheckingOut !== isCheckingOut) {
    setSeen({ isOpen, isCheckingOut })
    if (!isOpen) setView({ name: "cart" })
    else if (isCheckingOut) setView({ name: "delivery" })
  }
  const isBusy = isPending || isCheckingOut
  // Here, not in CartView (replaced while Edit shows), so the count carries on across it.
  const shownSubtotal = useCountUp(subtotal)
  const openerRef = useRef<HTMLElement | null>(null)

  const editingLine =
    view.name === "edit" ? items.find((line) => line.id === view.lineId) : undefined

  function handleOpenChange(open: boolean) {
    if (open) openCart()
    // Locked while the order is placed.
    else if (!isCheckingOut) closeCart()
  }

  /** Opened without a Radix trigger, so Radix can't return focus: we do it ourselves. */
  function rememberOpener() {
    const active = document.activeElement
    openerRef.current = active instanceof HTMLElement ? active : null
  }

  function returnFocusToOpener(event: Event) {
    const opener = openerRef.current
    // Opener gone (e.g. the toast closed): Radix default.
    if (!opener?.isConnected) return
    event.preventDefault()
    opener.focus()
  }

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
          // On error the edit stays open.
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
        subtotal={shownSubtotal}
        currencyCode={currencyCode}
        isPending={isBusy}
        isCheckingOut={isCheckingOut}
        isSyncing={isSyncing}
        onEdit={(lineId) => setView({ name: "edit", lineId })}
        onRemove={removeItem}
        onChangeQuantity={(lineId, quantity) => {
          const line = items.find((item) => item.id === lineId)
          // The API takes the notes with every update, so the line's own are sent back.
          if (line) {
            void updateLine(lineId, {
              quantity,
              cakeWording: line.cakeWording,
              greetingCard: line.greetingCard,
            })
          }
        }}
        onChooseDelivery={() => setView({ name: "delivery" })}
        emptySuggestions={emptySuggestions}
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

      {/* Mounted only while there is an error, so each error opens a fresh popup. */}
      {error != null && (
        <ApiErrorDialog
          message={getApiErrorDetails(error).message}
          canTryAgain={false}
          onClose={dismissError}
        />
      )}

      {/* Checkout errors; the details stay, so PROCEED can be pressed again. */}
      {checkoutPopupMessage && (
        <ApiErrorDialog message={checkoutPopupMessage} canTryAgain={false} onClose={dismissPopup} />
      )}
    </>
  )
}
