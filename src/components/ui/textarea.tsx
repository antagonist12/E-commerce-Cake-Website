import * as React from "react"

import { cn } from "cn"

// Union Bakery change (not from shadcn): the `variant` prop was added. See docs/DESIGN.md
// "Changes to shadcn components".
const textareaVariants = {
  default: "",
  // Note box (cake wording, greeting card): square, dark border, room at the bottom for the
  // character counter, red border when over the limit.
  note: "rounded-none border-foreground bg-background px-3 pt-2.5 pb-7 text-sm aria-invalid:border-destructive md:text-sm",
}

function Textarea({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"textarea"> & { variant?: keyof typeof textareaVariants }) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        textareaVariants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
