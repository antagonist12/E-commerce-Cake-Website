import { formatDeliveryDate } from "@/lib/delivery/delivery.utils"
import { DELIVERY_TIME_SLOTS } from "@/lib/mock/delivery"
import { formatPrice } from "@/lib/price"
import { useCart } from "@/providers/CartProvider/CartProvider"
import { getLineTotal } from "@/providers/CartProvider/CartProvider.utils"
import { useDelivery } from "@/providers/DeliveryProvider/DeliveryProvider"

import { describeLine } from "../CartItem/CartItem.utils"
import { styles } from "./OrderSummary.styles"

type OrderSummaryProps = {
  /** The picked date, if it has not passed (DeliveryView decides). */
  date: Date | undefined
}

/**
 * What is about to be ordered, above the delivery fields: each line with its quantity and price,
 * the subtotal, and (once picked) when it arrives. Read only (BACK goes to the cart to edit).
 * The delivery fee is not shown: the API does not send one.
 */
export function OrderSummary({ date }: OrderSummaryProps) {
  const { items, subtotal, currencyCode } = useCart()
  const { timeSlotId } = useDelivery()
  const slotLabel = DELIVERY_TIME_SLOTS.find((slot) => slot.id === timeSlotId)?.label

  return (
    <section aria-labelledby="order-summary-title" className={styles.root}>
      <h2 id="order-summary-title" className={styles.title}>
        Order Summary
      </h2>

      <ul className={styles.lines}>
        {items.map((line) => {
          const details = describeLine(line)
          return (
            <li key={line.id} className={styles.line}>
              <div className={styles.lineText}>
                <p className={styles.lineName}>
                  <span className={styles.lineQuantity}>{line.quantity}x</span> {line.productName}
                </p>
                {details && <p className={styles.lineDetails}>{details}</p>}
              </div>
              <span className={styles.linePrice}>
                {formatPrice(getLineTotal(line), line.currencyCode)}
              </span>
            </li>
          )
        })}
      </ul>

      <div className={styles.subtotal}>
        <span className={styles.subtotalLabel}>Subtotal</span>
        <span className={styles.subtotalValue}>{formatPrice(subtotal, currencyCode)}</span>
      </div>

      {date && slotLabel && (
        <p className={styles.when}>
          Delivery on <strong>{formatDeliveryDate(date)}</strong>, {slotLabel}
        </p>
      )}
    </section>
  )
}
