"use client"

import {
  useEffect,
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
  /** Never empty (the mapper adds a placeholder). */
  images: ProductImage[]
  productName: string
  /** next/image `sizes` for the photo on the page. */
  sizes: string
}

/**
 * The product photos on the page: a row you swipe (snap, one photo at a time; a trackpad or the
 * thumbnails work too), each photo a button that opens every image full screen. A row of
 * thumbnails sits under it when there is more than one image. In the lightbox the arrows are
 * always there (disabled at the ends or with one image); ← → keys work too.
 */
export function ProductImageLightbox({ images, productName, sizes }: ProductImageLightboxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [index, setIndex] = useState(0)
  // The photo in view on the page (swiped to, or picked with the thumbnails).
  const [activeIndex, setActiveIndex] = useState(0)
  const count = images.length
  const canGoBack = index > 0
  const canGoForward = index < count - 1
  const trackRef = useRef<HTMLDivElement>(null)
  // One button per photo on the page; the photo grows out of the one in view (lightboxMorph.ts).
  const photoButtons = useRef<(HTMLButtonElement | null)[]>([])
  const frameRef = useRef<HTMLDivElement>(null)
  const enterFrom = useRef<DOMRect | null>(null)
  const isClosing = useRef(false)

  // Which photo is in view: the one that is mostly inside the row.
  useEffect(() => {
    const track = trackRef.current
    if (!track || count < 2) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting)
            setActiveIndex(Number((entry.target as HTMLElement).dataset.index))
        }
      },
      { root: track, threshold: 0.6 }
    )
    for (const slide of track.children) observer.observe(slide)
    return () => observer.disconnect()
  }, [count])

  function showImage(next: number) {
    setIndex(Math.min(Math.max(next, 0), count - 1))
  }

  /** Slides the row to photo `next` (at once with reduced motion or when `instant`). */
  function pickImage(next: number, instant = false) {
    const track = trackRef.current
    if (!track) return
    const behavior = instant || prefersReducedMotion() ? "auto" : "smooth"
    track.scrollTo({ left: next * track.clientWidth, behavior })
    setActiveIndex(next)
  }

  function openAt(photoIndex: number) {
    const button = photoButtons.current[photoIndex]
    enterFrom.current = button && !prefersReducedMotion() ? button.getBoundingClientRect() : null
    setIndex(photoIndex)
    setIsOpen(true)
  }

  /**
   * Back into the page photo first, then close. If another image was opened meanwhile, the page
   * shows that one and the lightbox just fades.
   */
  async function requestClose() {
    const frame = frameRef.current
    const thumb = photoButtons.current[activeIndex]
    if (isClosing.current) return
    if (index !== activeIndex) pickImage(index, true)
    if (frame && thumb && index === activeIndex && !prefersReducedMotion()) {
      isClosing.current = true
      await morphOut(frame, thumb.getBoundingClientRect())
      isClosing.current = false
    }
    setIsOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") showImage(index - 1)
    if (event.key === "ArrowRight") showImage(index + 1)
  }

  return (
    <div className={styles.gallery}>
      <div data-fly-source className={styles.mainFrame}>
        <div
          ref={trackRef}
          role={count > 1 ? "group" : undefined}
          aria-roledescription={count > 1 ? "carousel" : undefined}
          aria-label={count > 1 ? `${productName} photos` : undefined}
          className={styles.track}
        >
          {images.map((image, imageIndex) => (
            <div key={image.id ?? image.url} data-index={imageIndex} className={styles.slide}>
              <button
                ref={(element) => {
                  photoButtons.current[imageIndex] = element
                }}
                type="button"
                aria-label={
                  count > 1 ? `View full image ${imageIndex + 1} of ${count}` : "View full image"
                }
                aria-haspopup="dialog"
                // Only the photo in view can be reached (the others are off to the side).
                inert={imageIndex !== activeIndex}
                onClick={() => openAt(imageIndex)}
                className={styles.trigger}
              >
                <Image
                  src={image.url}
                  alt={image.altText}
                  fill
                  priority={imageIndex === 0}
                  loading={imageIndex === 0 ? undefined : "eager"}
                  sizes={sizes}
                  data-active-photo={imageIndex === activeIndex ? "" : undefined}
                  className={styles.triggerImage}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <ul className={styles.thumbs} aria-label={`${productName} photo list`}>
          {images.map((image, imageIndex) => (
            <li key={image.id ?? image.url} className={styles.thumbItem}>
              <button
                type="button"
                aria-label={`Show photo ${imageIndex + 1} of ${count}`}
                aria-pressed={imageIndex === activeIndex}
                onClick={() => pickImage(imageIndex)}
                className={styles.thumb}
              >
                <Image src={image.url} alt="" fill sizes="80px" className={styles.thumbImage} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) void requestClose()
        }}
      >
        <DialogContent
          showCloseButton={false}
          overlayClassName={styles.overlay}
          className={styles.content}
          onKeyDown={handleKeyDown}
          // There is no Radix trigger (the photos are plain buttons): focus goes back to the one in view.
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            photoButtons.current[activeIndex]?.focus()
          }}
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
    </div>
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
