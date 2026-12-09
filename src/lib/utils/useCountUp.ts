import { useEffect, useRef, useState } from "react"

const DEFAULT_DURATION_MS = 400

/**
 * The number to show: `value` itself at first, and after that it counts from what was shown to
 * the new `value` (ease-out). With reduced motion it jumps at once. The last step is always the
 * exact `value`.
 */
export function useCountUp(value: number, duration = DEFAULT_DURATION_MS) {
  const [shown, setShown] = useState(value)
  const shownRef = useRef(value)

  useEffect(() => {
    if (shownRef.current === value) return

    const from = shownRef.current
    const steps = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : duration
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const progress = steps === 0 ? 1 : Math.min((now - start) / steps, 1)
      const next = progress === 1 ? value : Math.round(from + (value - from) * easeOut(progress))
      shownRef.current = next
      setShown(next)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return shown
}

function easeOut(progress: number) {
  return 1 - (1 - progress) ** 3
}
