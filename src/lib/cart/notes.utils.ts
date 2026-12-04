/** Max characters for the cake wording (Figma: "Optional · max. 50 characters"). */
export const CAKE_WORDING_MAX_LENGTH = 50

/** Max characters for the greeting card (Figma: "Optional · max. 100 characters"). */
export const GREETING_CARD_MAX_LENGTH = 100

/**
 * Character count of an optional note and whether it is over its limit.
 * `null` means the note's box is not ticked: count 0, never over the limit.
 *
 * @example
 * getNoteStatus("Happy Birthday!", 50) // { count: 15, isOverLimit: false }
 */
export function getNoteStatus(
  value: string | null,
  maxLength: number
): { count: number; isOverLimit: boolean } {
  const count = value?.length ?? 0
  return { count, isOverLimit: count > maxLength }
}

/**
 * The note to save on a cart line. A box that is not ticked, or ticked with nothing typed,
 * means no note.
 *
 * @example
 * toSavedNote("  Happy Birthday! ") // "Happy Birthday!"
 * toSavedNote("") // undefined
 * toSavedNote(null) // undefined
 */
export function toSavedNote(value: string | null) {
  return value?.trim() || undefined
}
