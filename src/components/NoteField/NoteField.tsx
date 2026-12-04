"use client"

import { useId } from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getNoteStatus } from "@/lib/cart/notes.utils"
import { cn } from "@/lib/utils"

import { styles } from "./NoteField.styles"

type NoteFieldProps = {
  label: string
  maxLength: number
  /** null = box not ticked. A string (even empty) = ticked, with the text typed so far. */
  value: string | null
  onChange: (value: string | null) => void
}

/**
 * A tickable extra (cake wording, greeting card), used on Product Detail and in Edit Cart.
 * Ticking it shows a text box with a character counter. Typing past the limit is allowed on
 * purpose: the counter and border turn red and an error shows, so the user sees what to shorten.
 */
export function NoteField({ label, maxLength, value, onChange }: NoteFieldProps) {
  const id = useId()
  const counterId = `${id}-counter`
  const errorId = `${id}-error`
  const isChecked = value !== null
  const { count, isOverLimit } = getNoteStatus(value, maxLength)

  return (
    <div className={styles.root}>
      <div className={styles.row}>
        <Label htmlFor={id} className={cn(styles.text, styles.textDesktop)}>
          <span className={styles.label}>{label}</span>
          <span className={styles.hint}>Optional · max. {maxLength} characters</span>
        </Label>
        <Checkbox
          id={id}
          variant="square"
          size="lg"
          checked={isChecked}
          onCheckedChange={(checked) => onChange(checked === true ? "" : null)}
        />
      </div>

      {isChecked && (
        <>
          <div className={styles.textareaWrapper}>
            <Textarea
              variant="note"
              aria-label={label}
              aria-invalid={isOverLimit}
              aria-describedby={isOverLimit ? `${counterId} ${errorId}` : counterId}
              value={value}
              onChange={(event) => onChange(event.target.value)}
            />
            <span id={counterId} className={styles.counter({ overLimit: isOverLimit })}>
              {count}/{maxLength}
            </span>
          </div>
          {isOverLimit && (
            <p id={errorId} className={styles.error}>
              Maximum {maxLength} characters
            </p>
          )}
        </>
      )}
    </div>
  )
}
