import { cn } from "cn"

// Union Bakery change (not from shadcn): default color is `bg-skeleton` instead of `bg-muted`,
// which was too light on the cream page, and a light band sweeps across it (shimmer) instead of
// the pulse. With reduced motion it stays a plain grey block.
// See docs/DESIGN.md "Changes to shadcn components".
const SHIMMER_BAND =
  "before:absolute before:inset-0 before:hidden before:bg-linear-to-r before:from-transparent before:via-skeleton-shine before:to-transparent motion-safe:before:block motion-safe:before:animate-shimmer"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("relative overflow-hidden rounded-md bg-skeleton", SHIMMER_BAND, className)}
      {...props}
    />
  )
}

export { Skeleton }
