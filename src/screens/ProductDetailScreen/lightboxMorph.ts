/*
 * The photo "grows" out of the page thumbnail into the lightbox and shrinks back (shared-element
 * transition, no library). Everything here is only used by ProductImageLightbox; to take the
 * effect out, remove its calls there and delete this file.
 */

const MORPH_DURATION_MS = 360
const MORPH_EASING = "cubic-bezier(0.22, 1, 0.36, 1)"

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * Keyframes that make `frame` (the photo's box, as it is on screen) look like `thumb` (the page
 * thumbnail): scaled evenly until it covers the thumbnail, centered on it, and cropped to its
 * shape (like `object-cover`). No stretching: only an even scale and a crop.
 */
export function getMorphKeyframes(thumb: DOMRect, frame: DOMRect): [Keyframe, Keyframe] {
  const scale = Math.max(thumb.width / frame.width, thumb.height / frame.height)
  const shiftX = thumb.left + thumb.width / 2 - (frame.left + frame.width / 2)
  const shiftY = thumb.top + thumb.height / 2 - (frame.top + frame.height / 2)
  const cropX = Math.max((frame.width - thumb.width / scale) / 2, 0)
  const cropY = Math.max((frame.height - thumb.height / scale) / 2, 0)

  return [
    {
      transform: `translate(${shiftX}px, ${shiftY}px) scale(${scale})`,
      clipPath: `inset(${cropY}px ${cropX}px)`,
    },
    { transform: "none", clipPath: "inset(0px 0px)" },
  ]
}

/** Thumbnail → full size. Runs before the first paint, so the photo never flashes full size. */
export function morphIn(frame: HTMLElement, thumb: DOMRect) {
  const [from, to] = getMorphKeyframes(thumb, frame.getBoundingClientRect())
  frame.animate([from, to], { duration: MORPH_DURATION_MS, easing: MORPH_EASING })
}

/** Full size → thumbnail. Resolves when it has arrived. */
export function morphOut(frame: HTMLElement, thumb: DOMRect) {
  const [from, to] = getMorphKeyframes(thumb, frame.getBoundingClientRect())
  const animation = frame.animate([to, from], {
    duration: MORPH_DURATION_MS * 0.8,
    easing: MORPH_EASING,
    fill: "forwards",
  })
  return animation.finished.then(
    () => undefined,
    () => undefined
  )
}
