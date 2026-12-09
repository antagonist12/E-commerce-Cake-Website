import { cn } from "cn"

// Union Bakery change: `bg-skeleton` (bg-muted was too light on the cream page) and a shimmer
// band instead of the pulse; plain grey with reduced motion. See docs/DESIGN.md "Changes to shadcn components".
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
