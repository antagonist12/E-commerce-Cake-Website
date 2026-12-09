import { defineStyles } from "@/lib/utils/defineStyles"

/* Figma "Add to Cart" (one cart line). Same on every size. */
export const styles = defineStyles({
  // Slides and fades in (from the right in the side panel, from below in the bottom sheet),
  // staggered; fades out while being removed.
  item: "flex gap-4 py-4 transition-opacity duration-200 first:pt-0 data-removing:opacity-40 motion-safe:animate-in motion-safe:duration-300 motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:lg:slide-in-from-right-4",
  imageWrapper: "relative size-24 shrink-0 overflow-hidden rounded-xl",
  image: "object-cover",
  info: "flex min-w-0 flex-1 flex-col",
  topRow: "flex items-baseline justify-between gap-3",
  name: "text-base leading-6 font-semibold uppercase",
  price: "shrink-0 font-display text-lg text-price",
  details: "text-base text-foreground/70",
  // Wording and card: 12px, two lines at most, then "...".
  extras: "flex flex-col gap-0.5",
  extra: "line-clamp-2 text-xs break-words text-foreground/70",
  bottomRow: "mt-auto flex items-center justify-between pt-3",
  actions: "flex items-center gap-1",
  // Edit (pencil) and remove (trash): icons in 40px targets (Button variant "text").
  iconButton: "size-10 hover:opacity-70",
  icon: "size-5",
  // Not in Figma: the trash is red, so it reads as the destructive one.
  removeIcon: "text-(--cart-badge)",
})
