"use client"

import * as React from "react"

import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Toggle as TogglePrimitive } from "radix-ui"

// Union Bakery change: variant "size-option" and size "option". See docs/DESIGN.md "Changes to shadcn components".

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none hover:bg-muted hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-muted data-[state=on]:bg-muted dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-input bg-transparent hover:bg-muted",
        // Cake size option: 1px dashed box; picked: 2px solid army green. A border can't animate from
        // dashed to solid, so the dashed one stays and a 2px solid ring (::after) fades in over it.
        // Sold-out sizes are faded and can't be picked.
        "size-option":
          "relative flex-col rounded-xl border border-dashed border-option-border bg-transparent text-foreground duration-200 after:pointer-events-none after:absolute after:-inset-px after:rounded-[inherit] after:border-2 after:border-solid after:border-option-border-selected after:opacity-0 hover:border-option-border-selected hover:bg-transparent disabled:border-foreground/40 disabled:opacity-60 aria-pressed:bg-transparent data-[state=on]:bg-transparent data-[state=on]:after:opacity-100 motion-safe:after:transition-opacity motion-safe:after:duration-200 dark:disabled:opacity-70",
      },
      size: {
        default:
          "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-7 min-w-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        // 80px tall, 16px top/bottom, 8px sides ("SLICE" fits at 1024), no gap between lines.
        option: "h-20 min-w-0 gap-0 px-2 py-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
