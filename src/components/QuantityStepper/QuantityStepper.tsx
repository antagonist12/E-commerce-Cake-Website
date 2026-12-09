import { useId, type ChangeEvent } from "react"

import { MinusIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { styles } from "./QuantityStepper.styles"
import { MIN_QUANTITY, isValidQuantity, toQuantity } from "./QuantityStepper.utils"

type QuantityStepperProps = {
  /** null while empty. null and 0 are not valid: the parent keeps its button disabled. */
  value: number | null
  onChange: (value: number | null) => void
  labelId?: string
  /** Smaller, for a cart line. */
  compact?: boolean
  /** Disables the controls (e.g. while a request runs). */
  disabled?: boolean
  /**
   * Called with a valid quantity on a button press, or when the typed number is confirmed
   * (Enter or leaving the field). For places that save at once (the cart).
   */
  onCommit?: (value: number) => void
}

/** − / number / +. The number can be typed (digits only); empty or 0 goes back to 1 on blur. */
export function QuantityStepper({
  value,
  onChange,
  labelId,
  compact = false,
  disabled = false,
  onCommit,
}: QuantityStepperProps) {
  const errorId = useId()
  const isValid = isValidQuantity(value)

  function handleType(event: ChangeEvent<HTMLInputElement>) {
    onChange(toQuantity(event.target.value))
  }

  function step(next: number) {
    onChange(next)
    onCommit?.(next)
  }

  return (
    <div className={styles.root}>
      <div
        role="group"
        aria-labelledby={labelId}
        className={cn(styles.row, compact && styles.rowCompact)}
      >
        <Button
          variant="quantity"
          size="icon-round"
          aria-label="Decrease quantity"
          disabled={disabled || !isValid || value <= MIN_QUANTITY}
          onClick={() => isValid && step(value - 1)}
        >
          <MinusIcon className={styles.icon} />
        </Button>
        <input
          // Not type="number": no arrows or scroll-wheel changes; still a number keypad.
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Quantity"
          aria-invalid={!isValid}
          aria-describedby={isValid ? undefined : errorId}
          value={value ?? ""}
          // The box (padding and border) comes on top of the digits.
          style={{ width: `calc(${Math.max(String(value ?? "").length, 2) + 1}ch + 1.25rem)` }}
          onChange={handleType}
          disabled={disabled}
          onBlur={() => {
            if (!isValid) onChange(MIN_QUANTITY)
            onCommit?.(isValid ? value : MIN_QUANTITY)
          }}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          className={cn(styles.value, compact && styles.valueCompact)}
        />
        <Button
          variant="quantity"
          size="icon-round"
          aria-label="Increase quantity"
          disabled={disabled}
          onClick={() => step(isValid ? value + 1 : MIN_QUANTITY)}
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
