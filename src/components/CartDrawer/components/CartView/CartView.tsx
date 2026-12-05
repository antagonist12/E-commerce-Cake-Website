import { ShoppingBagIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SheetClose, SheetTitle } from "@/components/ui/sheet"
import type { CartLine } from "@/lib/cart/cart.types"
import { formatPrice } from "@/lib/price"
import { cn } from "@/lib/utils"

import { styles as drawerStyles } from "../../CartDrawer.styles"
import { CartItem } from "../CartItem/CartItem"
import { styles } from "./CartView.styles"

type CartViewProps = {
  lines: CartLine[]
  /** From the API, in thousands of rupiah. */
  subtotal: number
  /** True while a cart request or checkout runs. REMOVE waits for it. */
  isPending: boolean
  /** True while checkout runs: the close X and EDIT are disabled too (the panel is locked). */
  isCheckingOut: boolean
  onEdit: (id: string) => void
  onRemove: (id: string) => void
  onChooseDelivery: () => void
}

/**
 * Figma "Add to Cart": title, the list of lines, and the subtotal bar with the delivery button.
 * An empty cart shows a short message instead, with no subtotal bar. While the saved cart is
 * still loading (empty and busy) the body stays blank, so "empty" never flashes up by mistake.
 */
export function CartView({
  lines,
  subtotal,
  isPending,
  isCheckingOut,
  onEdit,
  onRemove,
  onChooseDelivery,
}: CartViewProps) {
  const isEmpty = lines.length === 0

  return (
    <>
      <div className={cn(drawerStyles.header, drawerStyles.headerDesktop)}>
        <div className={styles.titleRow}>
          <SheetTitle className={styles.title}>Cart</SheetTitle>
          <SheetClose asChild>
            <Button variant="text" size="icon-xs" aria-label="Close cart" disabled={isCheckingOut}>
              <XIcon className={styles.closeIcon} />
            </Button>
          </SheetClose>
        </div>
        <p className={styles.priceNote}>*All prices shown are in thousands of rupiah</p>
      </div>

      <div className={cn(drawerStyles.body, drawerStyles.bodyDesktop)}>
        {isEmpty ? (
          !isPending && <EmptyCart />
        ) : (
          <ul className={styles.lines}>
            {lines.map((line) => (
              <CartItem
                key={line.id}
                line={line}
                isPending={isPending}
                isEditDisabled={isCheckingOut}
                onEdit={() => onEdit(line.id)}
                onRemove={() => onRemove(line.id)}
              />
            ))}
          </ul>
        )}
      </div>

      {!isEmpty && (
        <div className={styles.footer}>
          <div className={styles.subtotalRow}>
            <span className={styles.subtotalLabel}>Subtotal</span>
            <span className={styles.subtotalValue}>{formatPrice(subtotal)}</span>
          </div>
          <Button
            variant="primary"
            size="cta-lg"
            onClick={onChooseDelivery}
            className={styles.button}
          >
            Choose Delivery Time
          </Button>
        </div>
      )}
    </>
  )
}

/** Not in Figma: shown when the cart has no lines. No button; the X at the top closes the panel. */
function EmptyCart() {
  return (
    <div className={styles.empty}>
      <ShoppingBagIcon aria-hidden className={styles.emptyIcon} />
      <p className={styles.emptyTitle}>Your cart is empty</p>
      <p className={styles.emptyText}>Cakes you add will show up here.</p>
    </div>
  )
}
