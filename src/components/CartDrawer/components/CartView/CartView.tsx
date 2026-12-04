import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SheetClose, SheetTitle } from "@/components/ui/sheet"
import type { CartLine } from "@/lib/cart/cart.types"
import { formatPrice } from "@/lib/price"
import { cn } from "@/lib/utils"
import { getSubtotal } from "@/providers/CartProvider/CartProvider.utils"

import { styles as drawerStyles } from "../../CartDrawer.styles"
import { CartItem } from "../CartItem/CartItem"
import { styles } from "./CartView.styles"

type CartViewProps = {
  lines: CartLine[]
  onEdit: (id: string) => void
  onRemove: (id: string) => void
  onChooseDelivery: () => void
}

/** Figma "Add to Cart": title, the list of lines, and the subtotal bar with the delivery button. */
export function CartView({ lines, onEdit, onRemove, onChooseDelivery }: CartViewProps) {
  return (
    <>
      <div className={cn(drawerStyles.header, drawerStyles.headerDesktop)}>
        <div className={styles.titleRow}>
          <SheetTitle className={styles.title}>Cart</SheetTitle>
          <SheetClose asChild>
            <Button variant="text" size="icon-xs" aria-label="Close cart">
              <XIcon className={styles.closeIcon} />
            </Button>
          </SheetClose>
        </div>
        <p className={styles.priceNote}>*All prices shown are in thousands of rupiah</p>
      </div>

      <div className={cn(drawerStyles.body, drawerStyles.bodyDesktop)}>
        {lines.length === 0 ? (
          <p className={styles.empty}>Your cart is empty.</p>
        ) : (
          <ul className={styles.lines}>
            {lines.map((line) => (
              <CartItem
                key={line.id}
                line={line}
                onEdit={() => onEdit(line.id)}
                onRemove={() => onRemove(line.id)}
              />
            ))}
          </ul>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.subtotalRow}>
          <span className={styles.subtotalLabel}>Subtotal</span>
          <span className={styles.subtotalValue}>{formatPrice(getSubtotal(lines))}</span>
        </div>
        <Button
          variant="primary"
          size="cta-lg"
          disabled={lines.length === 0}
          onClick={onChooseDelivery}
          className={styles.button}
        >
          Choose Delivery Time
        </Button>
      </div>
    </>
  )
}
