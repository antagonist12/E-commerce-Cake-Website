"use client"

import { useState, type ReactNode } from "react"

import { MinusIcon, PlusIcon } from "lucide-react"

import { useCart } from "@/components/CartProvider/CartProvider"
import { parsePrice } from "@/components/CartProvider/CartProvider.utils"
import { NoteField } from "@/components/NoteField/NoteField"
import {
  CAKE_WORDING_MAX_LENGTH,
  GREETING_CARD_MAX_LENGTH,
  getNoteStatus,
  toSavedNote,
} from "@/components/NoteField/NoteField.utils"
import { cn } from "@/lib/utils"

import type { Product } from "./ProductDetailScreen"
import { styles } from "./ProductDetailScreen.styles"
import { splitSizeLabel } from "./ProductDetailScreen.utils"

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

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ?? product.variants[0]
  // A note over its limit blocks Add to Cart until it is shortened.
  const hasNoteOverLimit =
    getNoteStatus(cakeWording, CAKE_WORDING_MAX_LENGTH).isOverLimit ||
    getNoteStatus(greetingCard, GREETING_CARD_MAX_LENGTH).isOverLimit

  function handleAddToCart() {
    addItem({
      productHandle: product.handle,
      productName: product.title,
      variantId: selectedVariant.id,
      variantTitle: selectedVariant.title,
      price: parsePrice(selectedVariant.price),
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
        <h1 className={cn(styles.title, styles.titleDesktop)}>{product.title}</h1>
        <p className={cn(styles.price, styles.priceDesktop)}>{selectedVariant.price}</p>
      </div>
      <p className={styles.description}>{product.description}</p>

      <hr className={styles.divider} />

      <section className={cn(styles.sizeSection, styles.sizeSectionDesktop)}>
        <h2 id="cake-size-label" className={styles.sectionLabel}>
          Cake Size
        </h2>
        <div
          role="radiogroup"
          aria-labelledby="cake-size-label"
          className={cn(styles.sizeOptions, styles.sizeOptionsDesktop)}
        >
          {product.variants.map((variant) => {
            const { value, unit } = splitSizeLabel(variant.title)
            const isSelected = variant.id === selectedVariant.id

            return (
              <button
                key={variant.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={!variant.availableForSale}
                onClick={() => setSelectedVariantId(variant.id)}
                className={styles.sizeOption({ selected: isSelected })}
              >
                <span className={styles.sizeValue}>{value}</span>
                {unit && <span className={styles.sizeUnit}>{unit}</span>}
              </button>
            )
          })}
        </div>
      </section>

      <hr className={styles.dashedDivider} />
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
          <span id="quantity-label" className={styles.quantityLabel}>
            Quantity
          </span>
          <div role="group" aria-labelledby="quantity-label" className={styles.quantityControls}>
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity(quantity - 1)}
              className={styles.quantityButton}
            >
              <MinusIcon className={styles.quantityIcon} />
            </button>
            <span aria-live="polite" className={styles.quantityValue}>
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity(quantity + 1)}
              className={styles.quantityButton}
            >
              <PlusIcon className={styles.quantityIcon} />
            </button>
          </div>
        </div>

        <button
          type="button"
          disabled={hasNoteOverLimit}
          onClick={handleAddToCart}
          className={styles.addToCartButton}
        >
          Add to Cart
        </button>
      </div>
    </>
  )
}
