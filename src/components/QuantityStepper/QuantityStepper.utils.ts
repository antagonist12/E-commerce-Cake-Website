/** Fewest items of one line. There is no upper limit (Adit's call); the API decides. */
export const MIN_QUANTITY = 1

/**
 * Most digits that can be typed. 9 digits (up to 999,999,999) keeps the number a safe whole
 * number: a much longer one would lose precision or turn into "1e+21". A quantity the API does
 * not accept is shown by the usual error popup.
 */
export const MAX_QUANTITY_DIGITS = 9

/**
 * True for a quantity that can be sent to the API: a whole number of at least 1. False while
 * the field is empty (null) or at 0.
 *
 * @example
 * isValidQuantity(3) // true
 * isValidQuantity(0) // false
 * isValidQuantity(null) // false
 */
export function isValidQuantity(quantity: number | null): quantity is number {
  return quantity !== null && Number.isSafeInteger(quantity) && quantity >= MIN_QUANTITY
}

/**
 * What was typed or pasted, as a quantity: digits only, at most 9 of them. null when no digit is
 * left (an empty field).
 *
 * @example
 * toQuantity("12a") // 12
 * toQuantity("007") // 7
 * toQuantity("") // null
 */
export function toQuantity(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, MAX_QUANTITY_DIGITS)
  return digits ? Number(digits) : null
}
