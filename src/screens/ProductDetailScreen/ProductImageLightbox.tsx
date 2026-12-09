"use client"

import {
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react"
import Image from "next/image"

import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { ProductImage } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"

import { morphIn, morphOut, prefersReducedMotion } from "./lightboxMorph"
import { styles } from "./ProductImageLightbox.styles"

const CLICK_ZOOM = 2
const MAX_PINCH_ZOOM = 4
/** Two taps this close in time (ms) and space (px) are a double tap. */
const DOUBLE_TAP_MS = 300
const DOUBLE_TAP_DISTANCE = 30

type ProductImageLightboxProps = {
  /** Never empty (the mapper adds a placeholder). The first one is shown on the page. */
  images: ProductImage[]
  productName: string
  /** next/image `sizes` for the photo on the page. */
  sizes: string
}

/**
 * The product photo as a button that opens every product image full screen. Arrows are always
 * there (disabled at the ends or with one image); ← → keys work too. Opening grows the photo out
 * of the page photo and closing shrinks it back (lightboxMorph.ts).
 */
export function ProductImageLightbox({ images, productName, sizes }: ProductImageLightboxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const cover = images[0]
  const count = images.length
  const canGoBack = index > 0
  const canGoForward = index < count - 1
  // The page photo the lightbox photo grows out of and shrinks back into (lightboxMorph.ts).
  const triggerRef = useRef<HTMLButtonElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const enterFrom = useRef<DOMRect | null>(null)
  const isClosing = useRef(false)

  function showImage(next: number) {
    setIndex(Math.min(Math.max(next, 0), count - 1))
  }

  /**
   * Back into the page photo first, then close. Another image than the first one has no page
   * photo to go back to, so the lightbox just fades.
   */
  async function requestClose() {
    const frame = frameRef.current
    const trigger = triggerRef.current
    if (isClosing.current) return
    if (frame && trigger && index === 0 && !prefersReducedMotion()) {
      isClosing.current = true
      await morphOut(frame, trigger.getBoundingClientRect())
      isClosing.current = false
    }
    setIsOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") showImage(index - 1)
    if (event.key === "ArrowRight") showImage(index + 1)
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (open) {
          const trigger = triggerRef.current
          enterFrom.current =
            trigger && !prefersReducedMotion() ? trigger.getBoundingClientRect() : null
          setIndex(0)
          setIsOpen(true)
        } else {
          void requestClose()
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          aria-label="View full image"
          className={styles.trigger}
        >
          <Image
            src={cover.url}
            alt={cover.altText}
            fill
            priority
            sizes={sizes}
            className={styles.triggerImage}
          />
        </button>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        overlayClassName={styles.overlay}
        className={styles.content}
        onKeyDown={handleKeyDown}
      >
        <DialogTitle className="sr-only">{productName}</DialogTitle>
        <DialogDescription className="sr-only">
          Click or double-tap the image to zoom. Use the arrow keys to see the other images.
        </DialogDescription>

        <DialogClose asChild>
          <Button variant="ghost" size="icon-lg" aria-label="Close" className={styles.close}>
            <XIcon className={styles.closeIcon} />
          </Button>
        </DialogClose>

        {/* A new image starts unzoomed (the key remounts it). */}
        <ZoomableImage
          key={index}
          image={images[index]}
          frameRef={frameRef}
          takeEnterFrom={() => {
            const from = enterFrom.current
            enterFrom.current = null
            return from
          }}
          onClose={() => void requestClose()}
        />

        <div className={styles.bottomBar}>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Previous image"
            disabled={!canGoBack}
            onClick={() => showImage(index - 1)}
            className={styles.arrow}
          >
            <ChevronLeftIcon className={styles.arrowIcon} />
          </Button>
          <p aria-live="polite" className={styles.counter}>
            {index + 1} / {count}
          </p>
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Next image"
            disabled={!canGoForward}
            onClick={() => showImage(index + 1)}
            className={styles.arrow}
          >
            <ChevronRightIcon className={styles.arrowIcon} />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

type Zoom = { scale: number; x: number; y: number }
type Point = { x: number; y: number }

const NO_ZOOM: Zoom = { scale: 1, x: 0, y: 0 }

/**
 * One image with zoom. Mouse: a click toggles 2x and the image pans with the pointer. Touch:
 * pinch to zoom, drag to pan, double-tap toggles 2x. The empty space around it closes the dialog.
 */
function ZoomableImage({
  image,
  frameRef,
  takeEnterFrom,
  onClose,
}: {
  image: ProductImage
  frameRef: RefObject<HTMLDivElement | null>
  /** The thumbnail's box the first time the lightbox opens (then null), see lightboxMorph.ts. */
  takeEnterFrom: () => DOMRect | null
  onClose: () => void
}) {
  const [zoom, setZoom] = useState<Zoom>(NO_ZOOM)
  const [isTouching, setIsTouching] = useState(false)
  // Touch bookkeeping, kept in refs: it changes on every move and needs no re-render.
  const pointers = useRef(new Map<number, Point>())
  const gestureStart = useRef<{ zoom: Zoom; points: Point[] } | null>(null)
  const lastTap = useRef<{ time: number; point: Point } | null>(null)
  const tapStart = useRef<{ time: number; point: Point; moved: boolean } | null>(null)
  // Not every browser says the pointer type on `click`, so it is noted on pointerdown.
  const lastPointerType = useRef("mouse")

  const isZoomed = zoom.scale > 1

  // Before the first paint, so the photo starts as the thumbnail instead of flashing full size.
  useLayoutEffect(() => {
    const from = takeEnterFrom()
    if (from && frameRef.current) morphIn(frameRef.current, from)
  }, [frameRef, takeEnterFrom])

  /** Pointer position relative to the frame's centre. */
  function fromCenter(point: Point): Point {
    const box = frameRef.current?.getBoundingClientRect()
    if (!box) return { x: 0, y: 0 }
    return { x: point.x - box.left - box.width / 2, y: point.y - box.top - box.height / 2 }
  }

  /** Keeps the zoomed image covering the frame (no empty edge shows). */
  function clampZoom({ scale, x, y }: Zoom): Zoom {
    const box = frameRef.current?.getBoundingClientRect()
    if (!box || scale <= 1) return NO_ZOOM
    const maxX = ((scale - 1) * box.width) / 2
    const maxY = ((scale - 1) * box.height) / 2
    return {
      scale,
      x: Math.min(Math.max(x, -maxX), maxX),
      y: Math.min(Math.max(y, -maxY), maxY),
    }
  }

  /** Zoomed in at `scale` with `point` (from the centre) kept under the pointer. */
  function zoomAt(point: Point, scale: number): Zoom {
    return clampZoom({ scale, x: -(scale - 1) * point.x, y: -(scale - 1) * point.y })
  }

  function toggleZoomAt(clientPoint: Point) {
    setZoom(isZoomed ? NO_ZOOM : zoomAt(fromCenter(clientPoint), CLICK_ZOOM))
  }

  function handlePointerDown(event: PointerEvent) {
    lastPointerType.current = event.pointerType
    if (event.pointerType === "mouse") return
    const point = { x: event.clientX, y: event.clientY }
    pointers.current.set(event.pointerId, point)
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsTouching(true)
    gestureStart.current = { zoom, points: [...pointers.current.values()] }
    tapStart.current =
      pointers.current.size === 1 ? { time: event.timeStamp, point, moved: false } : null
  }

  function handlePointerMove(event: PointerEvent) {
    const point = { x: event.clientX, y: event.clientY }

    // Mouse: while zoomed, the image follows the pointer (edge of the frame = edge of the image).
    if (event.pointerType === "mouse") {
      if (isZoomed) setZoom(zoomAt(fromCenter(point), zoom.scale))
      return
    }

    if (!pointers.current.has(event.pointerId) || !gestureStart.current) return
    pointers.current.set(event.pointerId, point)
    const start = gestureStart.current
    const now = [...pointers.current.values()]

    if (tapStart.current && distance(point, tapStart.current.point) > 10) {
      tapStart.current.moved = true
    }

    if (now.length >= 2 && start.points.length >= 2) {
      // Pinch: scale by how far the two fingers moved apart.
      const ratio = distance(now[0], now[1]) / distance(start.points[0], start.points[1])
      const scale = Math.min(Math.max(start.zoom.scale * ratio, 1), MAX_PINCH_ZOOM)
      const growth = scale / start.zoom.scale
      setZoom(clampZoom({ scale, x: start.zoom.x * growth, y: start.zoom.y * growth }))
    } else if (now.length === 1 && start.zoom.scale > 1) {
      // One finger on a zoomed image: drag to pan.
      setZoom(
        clampZoom({
          scale: start.zoom.scale,
          x: start.zoom.x + point.x - start.points[0].x,
          y: start.zoom.y + point.y - start.points[0].y,
        })
      )
    }
  }

  function handlePointerUp(event: PointerEvent) {
    if (event.pointerType === "mouse") return
    pointers.current.delete(event.pointerId)
    // Carry on from here with the fingers that are still down.
    gestureStart.current = { zoom, points: [...pointers.current.values()] }
    if (pointers.current.size > 0) return
    setIsTouching(false)

    const tap = tapStart.current
    tapStart.current = null
    if (!tap || tap.moved) return

    const point = { x: event.clientX, y: event.clientY }
    const previous = lastTap.current
    const isDoubleTap =
      previous !== null &&
      event.timeStamp - previous.time < DOUBLE_TAP_MS &&
      distance(point, previous.point) < DOUBLE_TAP_DISTANCE
    lastTap.current = isDoubleTap ? null : { time: event.timeStamp, point }
    if (isDoubleTap) toggleZoomAt(point)
  }

  return (
    <div
      className={styles.stage}
      onClick={(event) => {
        // The empty space around the photo closes, like the backdrop.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={frameRef}
        className={cn(styles.frame, isZoomed ? styles.frameZoomed : styles.frameIdle)}
        style={getFrameStyle(image)}
        onClick={(event) => {
          // Touch taps are handled in pointerup (single vs double tap).
          if (lastPointerType.current !== "touch") {
            toggleZoomAt({ x: event.clientX, y: event.clientY })
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          className={cn(styles.zoomLayer, !isTouching && styles.zoomLayerAnimated)}
          style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}
        >
          <Image
            src={image.url}
            alt={image.altText}
            fill
            sizes="100vw"
            loading="eager"
            className={styles.image}
          />
        </div>
      </div>
    </div>
  )
}

/** As large as fits (leaving room for the close button and arrows), in the photo's own ratio. */
function getFrameStyle(image: ProductImage) {
  const ratio = image.width && image.height ? image.width / image.height : 1
  return {
    aspectRatio: String(ratio),
    width: `min(100%, calc((100dvh - 9rem) * ${ratio}))`,
  }
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
