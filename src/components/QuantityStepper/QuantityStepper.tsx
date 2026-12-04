import { MinusIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { styles } from "./QuantityStepper.styles"

type QuantityStepperProps = {
  value: number
  onChange: (value: number) => void
  /** Id of the visible "Quantity" label, if there is one. */
  labelId?: string
}

/**
 * The - / number / + control used on the product page and in Edit Cart (Figma: 32px green
 * circles, number in Rozha One). It can't go below 1.
 */
export function QuantityStepper({ value, onChange, labelId }: QuantityStepperProps) {
  return (
    <div role="group" aria-labelledby={labelId} className={styles.root}>
      <Button
        variant="quantity"
        size="icon-round"
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon className={styles.icon} />
      </Button>
      <span aria-live="polite" className={styles.value}>
        {value}
      </span>
      <Button
        variant="quantity"
        size="icon-round"
        aria-label="Increase quantity"
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon className={styles.icon} />
      </Button>
    </div>
  )
}
