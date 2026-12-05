import { useId, type ChangeEvent } from "react"

import { MinusIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { styles } from "./QuantityStepper.styles"
import { MIN_QUANTITY, isValidQuantity, toQuantity } from "./QuantityStepper.utils"

type QuantityStepperProps = {
  /**
   * The quantity. null while the field is empty; 0 when "0" is typed. Both are not valid
   * (`isValidQuantity`): the parent keeps its button disabled until it is 1 or more again.
   */
  value: number | null
  onChange: (value: number | null) => void
  /** Id of the visible "Quantity" label, if there is one. */
  labelId?: string
}

/**
 * The - / number / + control used on the product page and in Edit Cart (Figma: 32px green
 * circles, number in Rozha One). The number can also be typed: digits only (anything else,
 * also pasted, is dropped), at least 1, no upper limit (at most 9 digits, see
 * `MAX_QUANTITY_DIGITS`). Empty or 0 shows "Minimum quantity is 1" under it; leaving the field
 * then puts 1 back. The field grows with the number.
 */
export function QuantityStepper({ value, onChange, labelId }: QuantityStepperProps) {
  const errorId = useId()
  const isValid = isValidQuantity(value)

  function handleType(event: ChangeEvent<HTMLInputElement>) {
    onChange(toQuantity(event.target.value))
  }

  return (
    <div className={styles.root}>
      <div role="group" aria-labelledby={labelId} className={styles.row}>
        <Button
          variant="quantity"
          size="icon-round"
          aria-label="Decrease quantity"
          disabled={!isValid || value <= MIN_QUANTITY}
          onClick={() => isValid && onChange(value - 1)}
        >
          <MinusIcon className={styles.icon} />
        </Button>
        <input
          // Text, not "number": no browser arrows or scroll-wheel changes; a number keypad on phones.
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Quantity"
          aria-invalid={!isValid}
          aria-describedby={isValid ? undefined : errorId}
          value={value ?? ""}
          // Grows with the number: one character width per digit (at least the 2-digit width).
          style={{ width: `${Math.max(String(value ?? "").length, 2) + 0.5}ch` }}
          onChange={handleType}
          // Leaving the field empty or at 0 puts the smallest quantity back.
          onBlur={() => !isValid && onChange(MIN_QUANTITY)}
          className={styles.value}
        />
        <Button
          variant="quantity"
          size="icon-round"
          aria-label="Increase quantity"
          // From an empty field, + starts at 1.
          onClick={() => onChange(isValid ? value + 1 : MIN_QUANTITY)}
        >
          <PlusIcon className={styles.icon} />
        </Button>
      </div>
      {!isValid && (
        <p id={errorId} role="alert" className={styles.error}>
          Minimum quantity is {MIN_QUANTITY}
        </p>
      )}
    </div>
  )
}
