"use client"

import * as React from "react"

import { cn } from "cn"
import { CheckIcon } from "lucide-react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

// Union Bakery change (not from shadcn): the `variant` and `size` props were added. See docs/DESIGN.md
// "Changes to shadcn components".
const checkboxVariants = {
  default: "",
  // Square box with a dark border; filled dark with a light tick when checked.
  square:
    "rounded-none border-foreground data-checked:border-foreground data-checked:bg-foreground data-checked:text-background",
}

const checkboxSizes = {
  default: "",
  // 24px box, thicker border, 16px tick (cake wording, greeting card).
  lg: "size-6 border-[1.5px] [&_svg]:size-4",
}

function Checkbox({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  variant?: keyof typeof checkboxVariants
  size?: keyof typeof checkboxSizes
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        checkboxVariants[variant],
        checkboxSizes[size],
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
