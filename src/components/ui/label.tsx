"use client"

import * as React from "react"

import { cn } from "cn"
import { Label as LabelPrimitive } from "radix-ui"

// Union Bakery change (not from shadcn): the `variant` prop was added. See docs/DESIGN.md
// "Changes to shadcn components".
const labelVariants = {
  default: "",
  // Form field label: semibold, uppercase, grey. 14px (Delivery) or 10px (Login, Register).
  field: "font-semibold text-foreground/70 uppercase",
  "field-sm": "text-[10px] leading-4 font-semibold text-foreground/70 uppercase",
}

function Label({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root> & { variant?: keyof typeof labelVariants }) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        labelVariants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Label }
