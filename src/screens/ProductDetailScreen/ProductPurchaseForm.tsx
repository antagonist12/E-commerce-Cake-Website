"use client"

import { useId, useState, type ReactNode } from "react"
import { toast } from "sonner"

import { NoteField } from "@/components/NoteField/NoteField"
import { QuantityStepper } from "@/components/QuantityStepper/QuantityStepper"
import { isValidQuantity } from "@/components/QuantityStepper/QuantityStepper.utils"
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
  /** Server-rendered content above the quantity bar (the terms). */
  children: ReactNode
}

/** The interactive part of the product page: size, notes, quantity and Add to Cart. */
export function ProductPurchaseForm({ product, children }: ProductPurchaseFormProps) {
  const firstAvailable = product.variants.find((variant) => variant.availableForSale)
  const [selectedVariantId, setSelectedVariantId] = useState(firstAvailable?.id)
  // null = not ticked; a string (even "") = ticked.
  const [cakeWording, setCakeWording] = useState<string | null>(null)
  const [greetingCard, setGreetingCard] = useState<string | null>(null)
  const [quantity, setQuantity] = useState<number | null>(1)
  const { addItem, openCart, isPending } = useCart()
  const [isAdding, setIsAdding] = useState(false)
  const quantityLabelId = useId()

  const selectedVariant: ProductVariant | undefined =
    product.variants.find((variant) => variant.id === selectedVariantId) ?? product.variants[0]
  const hasNoteOverLimit =
    getNoteStatus(cakeWording, CAKE_WORDING_MAX_LENGTH).isOverLimit ||
    getNoteStatus(greetingCard, GREETING_CARD_MAX_LENGTH).isOverLimit
  // isPending: wait for any other cart request (e.g. loading the saved cart).
  const canAddToCart =
    selectedVariant?.availableForSale === true &&
    isValidQuantity(quantity) &&
    !hasNoteOverLimit &&
    !isAdding &&
    !isPending
  const isSoldOut = product.variants.every((variant) => !variant.availableForSale)
  const showSizes = hasSizeChoice(product.variants)

  /** Success: a toast with VIEW CART (the panel does not open). Failure: CartDrawer's popup. */
  async function handleAddToCart() {
    if (!selectedVariant || !canAddToCart || !isValidQuantity(quantity)) return

    setIsAdding(true)
    const isAdded = await addItem({
      variantId: selectedVariant.id,
      quantity,
      cakeWording: toSavedNote(cakeWording),
      greetingCard: toSavedNote(greetingCard),
    })
    setIsAdding(false)

    if (isAdded) {
      toast("Item added to cart", { action: { label: "View cart", onClick: openCart } })
    }
  }

  return (
    <>
      {product.badge && <span className={styles.badge}>{product.badge}</span>}

      <div className={cn(styles.titleRow, styles.titleRowDesktop)}>
        <h1 className={cn(styles.title, styles.titleDesktop)}>{product.name}</h1>
        <p className={cn(styles.price, styles.priceDesktop)}>
          {formatPrice(selectedVariant?.price ?? product.price, product.currencyCode)}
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
          {getAddButtonLabel(isSoldOut, isAdding)}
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
        // Clicking the picked size would clear it; keep it.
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

function getAddButtonLabel(isSoldOut: boolean, isAdding: boolean) {
  if (isSoldOut) return "Out of Stock"
  if (isAdding) return "Adding..."
  return "Add to Cart"
}
