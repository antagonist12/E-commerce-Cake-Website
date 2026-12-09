import * as React from "react"

import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

// Union Bakery change (not from shadcn): variants primary/text/quantity/field and sizes cta-sm/cta/cta-lg/
// inline/inline-sm/icon-round/field were added. See docs/DESIGN.md "Changes to shadcn components".

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
        // ── Union Bakery variants (added for the design, not from shadcn) ──
        // Army green, rounded, bold uppercase: Add to Cart, Shop Now, Checkout, Login, ...
        // A light press effect on the main CTAs.
        primary:
          "rounded-xl border-0 bg-primary font-bold text-primary-foreground uppercase duration-200 hover:bg-primary/90 motion-safe:active:scale-[0.98]",
        // Bold uppercase text with no box; takes the text color around it: CART, BACK, EDIT, ...
        text: "rounded-none border-0 font-bold uppercase duration-200 hover:opacity-80",
        // Round outline +/- buttons for quantity; faded when it can't go lower.
        quantity:
          "rounded-full border-primary bg-transparent text-primary hover:opacity-80 disabled:border-foreground/30 disabled:text-foreground/30 disabled:opacity-100",
        // Looks like a rounded form field (Delivery date). Grey while data-empty="true".
        field:
          "w-full justify-between rounded-xl border border-option-border bg-transparent px-4 text-left text-base font-semibold text-foreground transition-colors hover:border-primary focus-visible:border-primary focus-visible:ring-0 data-[empty=true]:font-normal data-[empty=true]:text-foreground/65 data-[state=open]:border-primary",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
        // ── Union Bakery sizes (added for the design, not from shadcn) ──
        // Figma buttons: 40px tall with 12px or 14px text, or 48px tall with 14px text.
        "cta-sm": "h-10 px-4 text-xs",
        cta: "h-10 px-4 text-sm",
        "cta-lg": "h-12 px-6 text-sm",
        // No height or padding, for the "text" variant.
        inline: "h-auto gap-1 p-0 text-xs",
        "inline-sm": "h-auto gap-1 p-0 text-sm",
        // 32px circle with a 20px icon, for the "quantity" variant.
        "icon-round": "size-8 [&_svg:not([class*='size-'])]:size-5",
        // Full-height underlined field, for the "field" variant.
        field: "h-12 gap-2 px-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
