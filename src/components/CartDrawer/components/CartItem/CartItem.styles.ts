import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Add to Cart" (one cart line). Same on every size. */
export const styles = defineStyles({
  // Slides in and fades in when shown (from the right in the side panel, from below in the bottom
  // sheet), staggered by place; fades out while being removed.
  item: "flex gap-4 py-4 transition-opacity duration-200 first:pt-0 data-removing:opacity-40 motion-safe:animate-in motion-safe:duration-300 motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:lg:slide-in-from-right-4",
  imageWrapper: "relative size-20 shrink-0 overflow-hidden rounded-xl",
  image: "object-cover",
  info: "flex min-w-0 flex-1 flex-col",
  topRow: "flex items-baseline justify-between gap-3",
  name: "text-sm leading-5 font-semibold uppercase",
  price: "shrink-0 font-display text-base text-price",
  details: "text-sm text-foreground/70",
  bottomRow: "mt-auto flex items-center justify-between pt-3",
  // Figma: "1x" with the number in Rozha One.
  quantity: "text-xs",
  quantityNumber: "font-display text-base",
  actions: "flex gap-3",
  // EDIT / REMOVE: 12px medium uppercase (Button variant "text", size "inline").
  actionButton: "font-medium hover:opacity-70",
})
