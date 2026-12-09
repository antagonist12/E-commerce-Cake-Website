/*
 * The photo "grows" out of the page thumbnail into the lightbox and back (no library).
 * Only ProductImageLightbox uses it: drop its calls and delete this file to remove the effect.
 */

const MORPH_DURATION_MS = 360
const MORPH_EASING = "cubic-bezier(0.22, 1, 0.36, 1)"

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * Keyframes that make `frame` look like `thumb`: an even scale until it covers the thumbnail,
 * centered and cropped to its shape (like `object-cover`). No stretching.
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

/** Thumbnail to full size. Runs before the first paint, so the photo never flashes full size. */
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
