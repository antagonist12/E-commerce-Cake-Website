import type { CartLine } from "@/lib/cart/cart.types"

import { getLineExtras } from "./CartItem.utils"
import { styles } from "./CartItem.styles"

/**
 * Cake wording and greeting card under the size: two lines at most, full text in the tooltip
 * and in Edit. Shared by the cart and the order summary.
 */
export function LineExtras({ line }: { line: CartLine }) {
  const extras = getLineExtras(line)
  if (extras.length === 0) return null

  return (
    <ul className={styles.extras}>
      {extras.map(({ key, label, text }) => (
        <li key={key} title={`${label}: "${text}"`} className={styles.extra}>
          {label}: &ldquo;{text}&rdquo;
        </li>
      ))}
    </ul>
  )
}
