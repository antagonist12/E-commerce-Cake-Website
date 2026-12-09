import * as React from "react"

import { cn } from "cn"

// Union Bakery change (not from shadcn): the `variant` prop was added. See docs/DESIGN.md
// "Changes to shadcn components".
const UNDERLINE =
  "rounded-xl border border-option-border bg-transparent px-4 transition-colors placeholder:text-foreground/65 hover:border-primary focus-visible:border-primary focus-visible:ring-0 aria-invalid:border-destructive aria-invalid:ring-0 dark:bg-transparent"

const inputVariants = {
  default: "",
  // A rounded box (Login, Register): 40px tall, 14px text.
  underline: `${UNDERLINE} h-10 text-sm md:text-sm`,
  // Same, bigger (Delivery phone): 48px tall, 18px text.
  "underline-lg": `${UNDERLINE} h-12 text-lg md:text-lg`,
}

function Input({
  className,
  type,
  variant = "default",
  ...props
}: React.ComponentProps<"input"> & { variant?: keyof typeof inputVariants }) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        inputVariants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Input }
