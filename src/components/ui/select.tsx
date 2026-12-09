"use client"

import * as React from "react"

import { cn } from "cn"
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react"
import { Select as SelectPrimitive } from "radix-ui"

// Union Bakery change (not from shadcn): the `variant` prop was added to SelectTrigger,
// SelectContent and SelectItem (variants "underline-lg", "box", "field-box", "flat", "menu" and "highlight"). See
// docs/DESIGN.md "Changes to shadcn components".
const selectTriggerVariants = {
  default: "",
  // Underlined field, 48px tall, 18px text, dark chevron (Delivery time).
  "underline-lg":
    "w-full cursor-pointer rounded-none border-0 border-b border-divider px-0 text-lg text-foreground focus-visible:border-foreground focus-visible:ring-0 data-placeholder:text-foreground/65 data-[size=default]:h-12 [&>svg]:size-5 [&>svg]:text-foreground",
  // Small square box with a 1px border, 40px tall, 14px medium text (the Shop's sort menu).
  box: "h-11 min-w-56 cursor-pointer rounded-full border-option-border bg-transparent pr-3 pl-4 text-sm font-semibold text-foreground transition-all duration-200 hover:border-primary hover:shadow-card focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[size=default]:h-11 [&>svg]:text-primary data-[state=open]:border-primary data-[state=open]:shadow-card [&>svg:last-child]:transition-transform data-[state=open]:[&>svg:last-child]:rotate-180",
  // Full-width bordered field, 48px tall, with an icon at the start; the border turns green on hover and when open (Delivery time).
  "field-box":
    "w-full cursor-pointer justify-between rounded-2xl border-option-border bg-transparent px-4 text-base font-semibold text-foreground hover:border-primary focus-visible:border-primary focus-visible:ring-0 data-[state=open]:border-primary data-placeholder:font-normal data-placeholder:text-foreground/65 data-[size=default]:h-12 [&>svg]:size-5 [&>svg]:text-primary data-[state=open]:border-primary data-[state=open]:shadow-card [&>svg:last-child]:transition-transform data-[state=open]:[&>svg:last-child]:rotate-180",
}

const selectContentVariants = {
  default: "",
  // Green bordered list with a soft shadow, rows touching (Delivery time).
  menu: "rounded-2xl bg-background p-1.5 shadow-card-hover ring-1 ring-primary/30",
  // Square white list with a thin border and no shadow.
  flat: "rounded-none bg-background p-0 shadow-none ring-1 ring-foreground/30",
}

const selectItemVariants = {
  default: "",
  // Tall rows, divided by thin lines; hover is light green, the picked one is filled army green with a white tick.
  // Tall rows divided by thin lines. Hover or keyboard focus: light green with a green bar on the left.
  // The picked row: bold green text on light green, with the same bar and a green tick.
  menu: "h-11 cursor-pointer gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors duration-150 focus:bg-primary/10 focus:text-foreground data-[state=checked]:bg-primary/15 data-[state=checked]:text-primary data-[state=checked]:focus:text-primary [&>span:first-child]:right-3.5 [&>span:first-child]:text-primary",
  // Bigger uppercase rows; the picked one is dark red (price) with a white tick on the left.
  highlight:
    "cursor-pointer rounded-none py-2 pr-2 pl-8 text-base uppercase focus:bg-foreground/5 data-[state=checked]:bg-price data-[state=checked]:text-primary-foreground data-[state=checked]:focus:bg-price data-[state=checked]:focus:**:text-primary-foreground [&>span:first-child]:right-auto [&>span:first-child]:left-2",
}

function Select({ ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Group>) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  )
}

function SelectValue({ ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  size = "default",
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default"
  variant?: keyof typeof selectTriggerVariants
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        selectTriggerVariants[variant],
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  position = "item-aligned",
  align = "center",
  variant = "default",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content> & {
  variant?: keyof typeof selectContentVariants
}) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-align-trigger={position === "item-aligned"}
        className={cn(
          "relative z-50 max-h-(--radix-select-content-available-height) min-w-36 origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
          selectContentVariants[variant],
          className
        )}
        position={position}
        align={align}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport
          data-position={position}
          className={cn(
            "data-[position=popper]:h-(--radix-select-trigger-height) data-[position=popper]:w-full data-[position=popper]:min-w-(--radix-select-trigger-width)",
            position === "popper" && ""
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  variant = "default",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & {
  variant?: keyof typeof selectItemVariants
}) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        selectItemVariants[variant],
        className
      )}
      {...props}
    >
      <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="pointer-events-none" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-slot="select-scroll-up-button"
      className={cn(
        "z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      className={cn(
        "z-10 flex cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
