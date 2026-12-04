import { cn } from "cn"

// Union Bakery change (not from shadcn): default color is `bg-skeleton` instead of `bg-muted`,
// which was too light on the cream page. See docs/DESIGN.md "Changes to shadcn components".
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-skeleton", className)}
      {...props}
    />
  )
}

export { Skeleton }
