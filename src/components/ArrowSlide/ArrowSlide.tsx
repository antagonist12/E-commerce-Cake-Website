import { ArrowRightIcon } from "lucide-react"

/**
 * A small arrow for buttons like SHOP NOW. It slides 4px right when its parent `group/button`
 * (every Button) is hovered or focused. No slide with reduced motion.
 */
export function ArrowSlide() {
  return (
    <ArrowRightIcon
      aria-hidden
      className="size-4 transition-transform duration-200 motion-safe:group-hover/button:translate-x-1 motion-safe:group-focus-visible/button:translate-x-1"
    />
  )
}
