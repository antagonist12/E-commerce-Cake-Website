"use client"

import { useId, useState, type ReactNode } from "react"

import { NoteField } from "@/components/NoteField/NoteField"
import { QuantityStepper } from "@/components/QuantityStepper/QuantityStepper"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  CAKE_WORDING_MAX_LENGTH,
  getNoteStatus,
  GREETING_CARD_MAX_LENGTH,
  toSavedNote,
} from "@/lib/cart/notes.utils"
import { formatPrice } from "@/lib/price"
import type { Product, ProductVariant } from "@/lib/product/product.types"
import { cn } from "@/lib/utils"
import { useCart } from "@/providers/CartProvider/CartProvider"

import { styles } from "./ProductDetailScreen.styles"
import { hasSizeChoice, splitSizeLabel } from "./ProductDetailScreen.utils"

type ProductPurchaseFormProps = {
  product: Product
  /** Server-rendered content shown above the quantity bar (the terms). */
  children: ReactNode
}

/**
 * The interactive part of the product page, so it is a client component ("use client"):
 * picking a size changes the price, ticking a note shows its text box, and +/- change the
 * quantity. Everything static stays in the server screen.
 *
 * "Add to cart" puts the chosen size, quantity and notes into the shared cart and opens the
 * cart panel.
 */
export function ProductPurchaseForm({ product, children }: ProductPurchaseFormProps) {
  const firstAvailable = product.variants.find((variant) => variant.availableForSale)
  const [selectedVariantId, setSelectedVariantId] = useState(firstAvailable?.id)
  // null = box not ticked. A string (even empty) = ticked, with the text typed so far.
  const [cakeWording, setCakeWording] = useState<string | null>(null)
  const [greetingCard, setGreetingCard] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const { addItem, openCart } = useCart()
  const quantityLabelId = useId()

  // Undefined when the product has no variants at all.
  const selectedVariant: ProductVariant | undefined =
    product.variants.find((variant) => variant.id === selectedVariantId) ?? product.variants[0]
  // A note over its limit blocks Add to Cart until it is shortened.
  const hasNoteOverLimit =
    getNoteStatus(cakeWording, CAKE_WORDING_MAX_LENGTH).isOverLimit ||
    getNoteStatus(greetingCard, GREETING_CARD_MAX_LENGTH).isOverLimit
  // Only a size that is for sale can go into the cart (all sizes may be sold out, or none exist).
  const canAddToCart = selectedVariant?.availableForSale === true && !hasNoteOverLimit
  // Every size sold out (or no sizes at all): the button says OUT OF STOCK instead.
  const isSoldOut = product.variants.every((variant) => !variant.availableForSale)
  // No sizes to pick (a single "Default Title" variant): hide the Cake Size block.
  const showSizes = hasSizeChoice(product.variants)

  function handleAddToCart() {
    if (!selectedVariant || !canAddToCart) return

    addItem({
      productHandle: product.handle,
      productName: product.name,
      variantId: selectedVariant.id,
      variantTitle: selectedVariant.title,
      price: selectedVariant.price,
      quantity,
      image: product.images[0],
      cakeWording: toSavedNote(cakeWording),
      greetingCard: toSavedNote(greetingCard),
    })
    openCart()
  }

  return (
    <>
      {product.badge && <span className={styles.badge}>{product.badge}</span>}

      <div className={cn(styles.titleRow, styles.titleRowDesktop)}>
        <h1 className={cn(styles.title, styles.titleDesktop)}>{product.name}</h1>
        <p className={cn(styles.price, styles.priceDesktop)}>
          {formatPrice(selectedVariant?.price ?? product.price)}
        </p>
      </div>
      {product.note && <p className={styles.note}>{product.note}</p>}
      <p className={styles.description}>{product.description}</p>

      <hr className={styles.divider} />

      {showSizes && (
        <>
          <SizeSection
            variants={product.variants}
            selectedVariantId={selectedVariant?.id}
            onSelect={setSelectedVariantId}
          />
          <hr className={styles.dashedDivider} />
        </>
      )}
      <NoteField
        label="Add Cake Wording"
        maxLength={CAKE_WORDING_MAX_LENGTH}
        value={cakeWording}
        onChange={setCakeWording}
      />
      <hr className={styles.dashedDivider} />
      <NoteField
        label="Add Greeting Card"
        maxLength={GREETING_CARD_MAX_LENGTH}
        value={greetingCard}
        onChange={setGreetingCard}
      />
      <hr className={cn(styles.notesEndDivider, styles.notesEndDividerDesktop)} />

      {children}

      <div className={cn(styles.quantityBar, styles.quantityBarDesktop)}>
        <div className={styles.quantity}>
          <span id={quantityLabelId} className={styles.quantityLabel}>
            Quantity
          </span>
          <QuantityStepper value={quantity} onChange={setQuantity} labelId={quantityLabelId} />
        </div>

        <Button
          variant="primary"
          size="cta-lg"
          disabled={!canAddToCart}
          onClick={handleAddToCart}
          className={styles.addToCartButton}
        >
          {isSoldOut ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>
    </>
  )
}

type SizeSectionProps = {
  variants: ProductVariant[]
  selectedVariantId: string | undefined
  onSelect: (variantId: string) => void
}

/** "Cake Size" with one box per size. A sold-out size is faded and cannot be picked. */
function SizeSection({ variants, selectedVariantId, onSelect }: SizeSectionProps) {
  const sizeLabelId = useId()

  return (
    <section className={cn(styles.sizeSection, styles.sizeSectionDesktop)}>
      <h2 id={sizeLabelId} className={styles.sectionLabel}>
        Cake Size
      </h2>
      <ToggleGroup
        type="single"
        variant="size-option"
        size="option"
        aria-labelledby={sizeLabelId}
        value={selectedVariantId ?? ""}
        // Clicking the size that is already picked would clear it; keep the current one.
        onValueChange={(value) => {
          if (value) onSelect(value)
        }}
        className={cn(styles.sizeOptions, styles.sizeOptionsDesktop)}
      >
        {variants.map((variant) => {
          const { value, unit } = splitSizeLabel(variant.title)

          return (
            <ToggleGroupItem
              key={variant.id}
              value={variant.id}
              disabled={!variant.availableForSale}
              aria-label={variant.title}
            >
              <span className={styles.sizeValue}>{value}</span>
              {unit && <span className={styles.sizeUnit}>{unit}</span>}
            </ToggleGroupItem>
          )
        })}
      </ToggleGroup>
    </section>
  )
}
