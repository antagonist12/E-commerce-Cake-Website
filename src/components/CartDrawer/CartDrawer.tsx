"use client"

import { useState } from "react"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { getErrorStatus } from "@/components/ApiErrorDialog/ApiErrorDialog.utils"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useCart } from "@/providers/CartProvider/CartProvider"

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
 * It also shows the cart's error popup (message + CLOSE) whenever a cart request fails, even when
 * the panel is closed (e.g. Add to Cart on the product page). The popup has no TRY AGAIN: the
 * visitor repeats the action themselves.
 */
export function CartDrawer() {
  const isDesktop = useIsDesktop()
  const {
    items,
    subtotal,
    isOpen,
    isPending,
    error,
    openCart,
    closeCart,
    updateLine,
    removeItem,
    dismissError,
  } = useCart()
  const [view, setView] = useState<DrawerView>({ name: "cart" })

  const editingLine =
    view.name === "edit" ? items.find((line) => line.id === view.lineId) : undefined

  function handleOpenChange(open: boolean) {
    setView({ name: "cart" })
    if (open) openCart()
    else closeCart()
  }

  function renderView() {
    if (editingLine) {
      return (
        <EditLineView
          // A new key resets the quantity when another line is opened.
          key={editingLine.id}
          line={editingLine}
          isPending={isPending}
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
        isPending={isPending}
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
          className={cn(styles.panel, styles.panelDesktop)}
        >
          {renderView()}
        </SheetContent>
      </Sheet>

      {/* Mounted only while there is an error, so every new error opens a fresh popup. */}
      {error != null && (
        <ApiErrorDialog status={getErrorStatus(error)} canTryAgain={false} onClose={dismissError} />
      )}
    </>
  )
}
