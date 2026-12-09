import { defineStyles } from "@/lib/utils/defineStyles"

/* Not in Figma: a round button at the bottom right that shows after scrolling down. */
export const styles = defineStyles({
  // Below the cart panel and the dialogs (z-50). Hidden: faded, a little lower, not focusable.
  root: "fixed right-4 z-40 flex size-12 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card-hover transition-[opacity,translate,background-color] duration-300 hover:bg-primary/90 motion-reduce:transition-none lg:right-6",
  hidden: "pointer-events-none translate-y-3 opacity-0",
  shown: "translate-y-0 opacity-100",
  // On a product page the Add to Cart bar sticks to the bottom, so the button sits above it.
  lowPosition: "bottom-4 lg:bottom-6",
  highPosition: "bottom-24 lg:bottom-32",
  icon: "size-5",
})
