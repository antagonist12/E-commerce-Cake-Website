import Image from "next/image"

import { Button } from "@/components/ui/button"
import type { CartLine } from "@/lib/cart/cart.types"
import { formatPrice } from "@/lib/price"
import { getLineTotal } from "@/providers/CartProvider/CartProvider.utils"

import { styles } from "./CartItem.styles"
import { describeLine } from "./CartItem.utils"

type CartItemProps = {
  line: CartLine
  onEdit: () => void
  onRemove: () => void
}

/** One line in the cart: photo, name, size (and extras), price, quantity, EDIT and REMOVE. */
export function CartItem({ line, onEdit, onRemove }: CartItemProps) {
  return (
    <li className={styles.item}>
      <div className={styles.imageWrapper}>
        <Image
          src={line.image.url}
          alt={line.image.altText}
          fill
          sizes="80px"
          className={styles.image}
        />
      </div>

      <div className={styles.info}>
        <div className={styles.topRow}>
          <h3 className={styles.name}>{line.productName}</h3>
          <span className={styles.price}>{formatPrice(getLineTotal(line))}</span>
        </div>
        <p className={styles.details}>{describeLine(line)}</p>

        <div className={styles.bottomRow}>
          <span className={styles.quantity}>
            <span className={styles.quantityNumber}>{line.quantity}</span>x
          </span>
          <div className={styles.actions}>
            <Button variant="text" size="inline" onClick={onEdit} className={styles.actionButton}>
              Edit
            </Button>
            <Button variant="text" size="inline" onClick={onRemove} className={styles.actionButton}>
              Remove
            </Button>
          </div>
        </div>
      </div>
    </li>
  )
}
