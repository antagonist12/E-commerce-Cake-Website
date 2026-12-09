import { useEffect, useEffectEvent, useState } from "react"
import Image from "next/image"

import { PencilIcon, Trash2Icon } from "lucide-react"

import { QuantityStepper } from "@/components/QuantityStepper/QuantityStepper"
import { isValidQuantity } from "@/components/QuantityStepper/QuantityStepper.utils"
import { Button } from "@/components/ui/button"
import type { CartLine } from "@/lib/cart/cart.types"
import { formatPrice } from "@/lib/price"
import { cn } from "@/lib/utils"
import { getLineTotal } from "@/providers/CartProvider/CartProvider.utils"

import { styles } from "./CartItem.styles"
import { LineExtras } from "./LineExtras"

/** Stagger step and cap, as on the product cards: the whole list is in within about 300 ms. */
const ENTER_STAGGER_MS = 40
const ENTER_STAGGER_MAX_STEPS = 5
/** The quantity is saved this long (ms) after the last press. */
const SAVE_DELAY_MS = 500

type CartItemProps = {
  line: CartLine
  /** True while a cart request runs; REMOVE waits for it. */
  isPending: boolean
  /** True while checkout runs: EDIT is disabled too. */
  isEditDisabled: boolean
  /** Place in the list: the slide-in is staggered by it. */
  enterIndex?: number
  onEdit: () => void
  onRemove: () => void
  /** Saves a new quantity (the stepper). */
  onChangeQuantity: (quantity: number) => void
}

/** One cart line: photo, name, size and extras, price, quantity stepper, EDIT, remove. */
export function CartItem({
  line,
  isPending,
  isEditDisabled,
  enterIndex = 0,
  onEdit,
  onRemove,
  onChangeQuantity,
}: CartItemProps) {
  // The stepper answers at once; the save follows a pause in pressing, so it never waits on a
  // previous request. `isDirty`: the shown number is not saved yet.
  const [quantity, setQuantity] = useState<number | null>(line.quantity)
  const [isDirty, setIsDirty] = useState(false)
  if (!isDirty && !isPending && quantity !== line.quantity) setQuantity(line.quantity)

  // Read when the timer fires, so a new function each render does not restart the wait.
  const save = useEffectEvent((next: number) => {
    if (next !== line.quantity) onChangeQuantity(next)
  })

  useEffect(() => {
    if (!isDirty || isPending || !isValidQuantity(quantity)) return
    const timer = setTimeout(() => {
      setIsDirty(false)
      save(quantity)
    }, SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [isDirty, isPending, quantity])

  const details = line.variantTitle
  // Fades while its REMOVE request runs; back to normal if it fails (no longer pending).
  const [isRemoveClicked, setIsRemoveClicked] = useState(false)
  const isRemoving = isRemoveClicked && isPending

  return (
    <li
      className={styles.item}
      style={{
        animationDelay: `${Math.min(enterIndex, ENTER_STAGGER_MAX_STEPS) * ENTER_STAGGER_MS}ms`,
      }}
      data-removing={isRemoving || undefined}
    >
      <div className={styles.imageWrapper}>
        <Image
          src={line.image.url}
          alt={line.image.altText}
          fill
          sizes="96px"
          className={styles.image}
        />
      </div>

      <div className={styles.info}>
        <div className={styles.topRow}>
          <h3 className={styles.name}>{line.productName}</h3>
          <span className={styles.price}>{formatPrice(getLineTotal(line), line.currencyCode)}</span>
        </div>
        {details && <p className={styles.details}>{details}</p>}
        <LineExtras line={line} />

        <div className={styles.bottomRow}>
          <QuantityStepper
            compact
            value={quantity}
            onChange={(next) => {
              setQuantity(next)
              setIsDirty(true)
            }}
          />
          <div className={styles.actions}>
            <Button
              variant="text"
              size="icon-sm"
              aria-label={`Edit ${line.productName}`}
              title="Edit"
              disabled={isEditDisabled}
              onClick={onEdit}
              className={styles.iconButton}
            >
              <PencilIcon aria-hidden className={styles.icon} />
            </Button>
            <Button
              variant="text"
              size="icon-sm"
              aria-label={`Remove ${line.productName}`}
              title="Remove"
              disabled={isPending}
              onClick={() => {
                setIsRemoveClicked(true)
                onRemove()
              }}
              className={styles.iconButton}
            >
              <Trash2Icon aria-hidden className={cn(styles.icon, styles.removeIcon)} />
            </Button>
          </div>
        </div>
      </div>
    </li>
  )
}
