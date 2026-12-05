import { useId, type ChangeEvent } from "react"

import { MinusIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { styles } from "./QuantityStepper.styles"
import { MIN_QUANTITY, isValidQuantity, toQuantity } from "./QuantityStepper.utils"

type QuantityStepperProps = {
  /** null while empty. null and 0 are not valid: the parent keeps its button disabled. */
  value: number | null
  onChange: (value: number | null) => void
  labelId?: string
}

/** − / number / +. The number can be typed (digits only); empty or 0 goes back to 1 on blur. */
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
          // Not type="number": no arrows or scroll-wheel changes; still a number keypad.
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Quantity"
          aria-invalid={!isValid}
          aria-describedby={isValid ? undefined : errorId}
          value={value ?? ""}
          style={{ width: `${Math.max(String(value ?? "").length, 2) + 0.5}ch` }}
          onChange={handleType}
          onBlur={() => !isValid && onChange(MIN_QUANTITY)}
          className={styles.value}
        />
        <Button
          variant="quantity"
          size="icon-round"
          aria-label="Increase quantity"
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
