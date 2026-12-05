/** No upper limit (product decision): the API decides. */
export const MIN_QUANTITY = 1

/** Keeps the number a safe integer (a long one would lose precision or become "1e+21"). */
export const MAX_QUANTITY_DIGITS = 9

/** A whole number ≥ 1; false for an empty field (null) or 0. */
export function isValidQuantity(quantity: number | null): quantity is number {
  return quantity !== null && Number.isSafeInteger(quantity) && quantity >= MIN_QUANTITY
}

/**
 * Digits only, at most 9; null when none are left.
 *
 * @example toQuantity("12a") // 12
 * @example toQuantity("") // null
 */
export function toQuantity(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, MAX_QUANTITY_DIGITS)
  return digits ? Number(digits) : null
}
