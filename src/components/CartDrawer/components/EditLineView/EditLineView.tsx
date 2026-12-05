"use client"

import { useState } from "react"

import { NoteField } from "@/components/NoteField/NoteField"
import { QuantityStepper } from "@/components/QuantityStepper/QuantityStepper"
import { isValidQuantity } from "@/components/QuantityStepper/QuantityStepper.utils"
import { Button } from "@/components/ui/button"
import { SheetTitle } from "@/components/ui/sheet"
import {
  CAKE_WORDING_MAX_LENGTH,
  getNoteStatus,
  GREETING_CARD_MAX_LENGTH,
  toSavedNote,
} from "@/lib/cart/notes.utils"
import type { CartLine, CartLineChanges } from "@/lib/cart/cart.types"
import { formatPrice } from "@/lib/price"
import { cn } from "@/lib/utils"

import { styles as drawerStyles } from "../../CartDrawer.styles"
import { styles } from "./EditLineView.styles"

type EditLineViewProps = {
  line: CartLine
  /** True while a cart request runs; UPDATE waits for it and reads "Saving...". */
  isPending: boolean
  onBack: () => void
  onUpdate: (changes: CartLineChanges) => void
}

/**
 * Figma "Edit Cart": BACK, product name, cake wording and greeting card, quantity +/- with the
 * line price, and UPDATE. Starts from the line's current values; nothing changes until UPDATE.
 */
export function EditLineView({ line, isPending, onBack, onUpdate }: EditLineViewProps) {
  // null while the quantity field is empty (see QuantityStepper).
  const [quantity, setQuantity] = useState<number | null>(line.quantity)
  // null = box not ticked (same as on the product page).
  const [cakeWording, setCakeWording] = useState(line.cakeWording ?? null)
  const [greetingCard, setGreetingCard] = useState(line.greetingCard ?? null)

  const hasNoteOverLimit =
    getNoteStatus(cakeWording, CAKE_WORDING_MAX_LENGTH).isOverLimit ||
    getNoteStatus(greetingCard, GREETING_CARD_MAX_LENGTH).isOverLimit

  // An empty or 0 quantity blocks UPDATE, so 0 is never sent to the API.
  const canUpdate = isValidQuantity(quantity) && !hasNoteOverLimit && !isPending

  function handleUpdate() {
    if (!canUpdate) return
    onUpdate({
      quantity,
      // Unticked, or ticked with nothing typed, removes the note from the line.
      cakeWording: toSavedNote(cakeWording),
      greetingCard: toSavedNote(greetingCard),
    })
  }

  return (
    <>
      <div className={cn(drawerStyles.header, drawerStyles.headerDesktop)}>
        <Button
          variant="text"
          size="inline-sm"
          onClick={onBack}
          className={drawerStyles.backButton}
        >
          Back
        </Button>
        <SheetTitle className={styles.title}>{line.productName}</SheetTitle>
      </div>

      <div className={cn(drawerStyles.body, drawerStyles.bodyDesktop)}>
        <NoteField
          label="Add Cake Wording"
          maxLength={CAKE_WORDING_MAX_LENGTH}
          value={cakeWording}
          onChange={setCakeWording}
        />
        <hr className={styles.dashedDivider} />
        <NoteField
          label="Add Greeting Card"
          maxLength={GREETING_CARD_MAX_LENGTH}
          value={greetingCard}
          onChange={setGreetingCard}
        />
        <hr className={styles.solidDivider} />

        <div className={styles.quantityRow}>
          <QuantityStepper value={quantity} onChange={setQuantity} />
          <span className={styles.price}>
            {formatPrice(line.price * (quantity ?? 0), line.currencyCode)}
          </span>
        </div>
      </div>

      <div className={styles.footer}>
        <Button
          variant="primary"
          size="cta-lg"
          disabled={!canUpdate}
          onClick={handleUpdate}
          className={styles.button}
        >
          {isPending ? "Saving..." : "Update"}
        </Button>
      </div>
    </>
  )
}
