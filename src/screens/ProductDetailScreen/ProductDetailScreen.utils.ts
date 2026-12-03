/**
 * Splits a size title into the big number and the small unit shown under it.
 *
 * @example
 * splitSizeLabel("20 cm") // { value: "20", unit: "cm" }
 * splitSizeLabel("Slice") // { value: "Slice", unit: undefined }
 */
export function splitSizeLabel(title: string): { value: string; unit?: string } {
  const match = title.match(/^(\d+)\s*(\D+)$/)
  if (!match) return { value: title }
  return { value: match[1], unit: match[2].trim() }
}
