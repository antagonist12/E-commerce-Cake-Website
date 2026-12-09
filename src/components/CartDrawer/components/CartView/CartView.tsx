import { Loader2Icon, ShoppingBagIcon, XIcon } from "lucide-react"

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
  /** Currency of the subtotal, from the API. */
  currencyCode: string
  /** True while a cart request or checkout runs. REMOVE waits for it. */
  isPending: boolean
  /** True while checkout runs: the close X and EDIT are disabled too (the panel is locked). */
  isCheckingOut: boolean
  /**
   * True while the cart follows a login change (restore or link). The body shows
   * "Loading your cart..." instead of the lines, so an old or empty cart never flashes.
   */
  isSyncing: boolean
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
  currencyCode,
  isPending,
  isCheckingOut,
  isSyncing,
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
        {isSyncing ? (
          <CartUpdating />
        ) : isEmpty ? (
          !isPending && <EmptyCart />
        ) : (
          <ul className={styles.lines}>
            {lines.map((line, index) => (
              <CartItem
                key={line.id}
                enterIndex={index}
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

      {!isEmpty && !isSyncing && (
        <div className={styles.footer}>
          <div className={styles.subtotalRow}>
            <span className={styles.subtotalLabel}>Subtotal</span>
            <span className={styles.subtotalValue}>{formatPrice(subtotal, currencyCode)}</span>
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

/** Not in Figma: shown while the cart follows a login change (restore or link). */
function CartUpdating() {
  return (
    <div role="status" className={styles.empty}>
      <Loader2Icon aria-hidden className={styles.updatingIcon} />
      <p className={styles.emptyText}>Loading your cart...</p>
    </div>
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
