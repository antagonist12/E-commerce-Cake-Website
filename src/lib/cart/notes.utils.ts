/** Figma: "Optional · max. 50 characters". */
export const CAKE_WORDING_MAX_LENGTH = 50

export const GREETING_CARD_MAX_LENGTH = 100

/** `null` = box not ticked: count 0, never over the limit. */
export function getNoteStatus(
  value: string | null,
  maxLength: number
): { count: number; isOverLimit: boolean } {
  const count = value?.length ?? 0
  return { count, isOverLimit: count > maxLength }
}

/**
 * Not ticked or empty means no note.
 *
 * @example toSavedNote("  Happy Birthday! ") // "Happy Birthday!"
 * @example toSavedNote("") // undefined
 */
export function toSavedNote(value: string | null) {
  return value?.trim() || undefined
}
