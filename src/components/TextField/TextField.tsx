"use client"

import { useId, useState, type ReactNode, type Ref } from "react"

import { EyeIcon, EyeOffIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { styles } from "./TextField.styles"

type TextFieldProps = {
  label: string
  type?: "text" | "email" | "password"
  placeholder: string
  autoComplete: string
  value: string
  onChange: (value: string) => void
  /** Called when the field is left, so the form can start showing its error. */
  onBlur: () => void
  /** Message to show under the field, or null for none. */
  error: string | null
  /** Extra text under the field (e.g. the password rules on Register). */
  hint?: ReactNode
  /** Reaches the text box itself, e.g. to focus the first wrong field on submit. */
  ref?: Ref<HTMLInputElement>
}

/**
 * A labelled text box with a line under it (Figma "Login/Register" and "Register").
 * A password field gets an eye button to show or hide what was typed.
 * The error looks like the note error on the product page (red text, red line).
 */
export function TextField({
  label,
  type = "text",
  placeholder,
  autoComplete,
  value,
  onChange,
  onBlur,
  error,
  hint,
  ref,
}: TextFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const [isPasswordShown, setIsPasswordShown] = useState(false)

  const isPassword = type === "password"
  const inputType = isPassword && isPasswordShown ? "text" : type
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ")

  return (
    <div className={styles.root}>
      <Label htmlFor={id} variant="field-sm">
        {label}
      </Label>
      <div className={styles.inputWrapper}>
        <Input
          ref={ref}
          id={id}
          variant="underline"
          type={inputType}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          aria-invalid={error !== null}
          aria-describedby={describedBy || undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className={isPassword ? styles.inputWithButton : undefined}
        />
        {isPassword && (
          // The wrapper holds the position, so the button's own press nudge doesn't move it.
          <span className={styles.eyeSlot}>
            <Button
              type="button"
              variant="text"
              size="icon-xs"
              aria-label={isPasswordShown ? "Hide password" : "Show password"}
              aria-pressed={isPasswordShown}
              onClick={() => setIsPasswordShown(!isPasswordShown)}
              className={styles.eyeButton}
            >
              {isPasswordShown ? (
                <EyeOffIcon className={styles.eyeIcon} />
              ) : (
                <EyeIcon className={styles.eyeIcon} />
              )}
            </Button>
          </span>
        )}
      </div>
      {hint && (
        <div id={hintId} className={styles.hint}>
          {hint}
        </div>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
