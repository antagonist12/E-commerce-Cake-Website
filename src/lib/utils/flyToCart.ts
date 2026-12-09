/*
 * Add to Cart: a copy of the product photo flies up to CART in the navbar. Self-contained: the
 * photo is marked `data-fly-source`, the navbar button `data-cart-target`, and
 * ProductPurchaseForm calls `flyToCart()` once the add worked. To take it out, remove those two
 * attributes and that call, and delete this file.
 */

const FLY_DURATION_MS = 750
const FLY_SIZE_AT_END = 24

/** Does nothing with reduced motion, or when the photo or the CART button can't be found. */
export function flyToCart() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  const source = document.querySelector<HTMLElement>("[data-fly-source]")
  const target = document.querySelector<HTMLElement>("[data-cart-target]")
  // The photo in view when there are several (the page photos sit side by side).
  const image =
    source?.querySelector<HTMLImageElement>("img[data-active-photo]") ??
    source?.querySelector<HTMLImageElement>("img")
  if (!source || !target || !image) return

  const from = source.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  // Only when the photo is on screen (otherwise there is nothing to lift off from).
  if (from.bottom < 0 || from.top > window.innerHeight || to.width === 0) return

  // Two layers so x and y can ease differently: that bends the path into an arc.
  const layer = document.createElement("div")
  const photo = image.cloneNode() as HTMLImageElement
  layer.setAttribute("aria-hidden", "true")
  Object.assign(layer.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    zIndex: "60",
    pointerEvents: "none",
  })
  photo.removeAttribute("srcset")
  photo.removeAttribute("sizes")
  photo.removeAttribute("loading")
  photo.removeAttribute("class")
  photo.removeAttribute("style")
  photo.src = image.currentSrc || image.src
  Object.assign(photo.style, {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    boxShadow: "0 8px 24px rgb(0 0 0 / 0.25)",
  })
  layer.append(photo)
  document.body.append(layer)

  const shiftX = to.left + to.width / 2 - (from.left + from.width / 2)
  const shiftY = to.top + to.height / 2 - (from.top + from.height / 2)
  const scale = FLY_SIZE_AT_END / Math.max(from.width, from.height)

  const timing = { duration: FLY_DURATION_MS, fill: "forwards" } as const
  layer.animate([{ translate: "0 0" }, { translate: `${shiftX}px 0` }], {
    ...timing,
    easing: "cubic-bezier(0.45, 0, 0.9, 0.6)",
  })
  const lift = photo.animate(
    [
      { translate: "0 0", scale: 1, opacity: 1 },
      { translate: `0 ${shiftY}px`, scale, opacity: 0.4 },
    ],
    { ...timing, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }
  )

  const remove = () => layer.remove()
  lift.finished.then(remove, remove)
}
