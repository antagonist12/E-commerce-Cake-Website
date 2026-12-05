"use client"

import { useLayoutEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"

import { ApiErrorDialog } from "@/components/ApiErrorDialog/ApiErrorDialog"
import { TextField } from "@/components/TextField/TextField"
import { Button } from "@/components/ui/button"
import { getApiErrorDetails } from "@/lib/api/errors"
import {
  getFirstInvalidField,
  getLoginErrors,
  LOGIN_FIELDS,
  toFormFieldErrors,
  type LoginValues,
} from "@/lib/auth/validation.utils"
import { useAuth, useLeaveWhenLoggedIn } from "@/providers/AuthProvider/AuthProvider"

import { styles } from "./LoginScreen.styles"

/** API field name → Login field. */
const LOGIN_API_FIELDS: Record<string, keyof LoginValues> = { email: "email", password: "password" }

/**
 * Starts the Login form fresh on every visit.
 *
 * With Cache Components, Next.js does not unmount a page when you leave it: it hides it
 * (React `<Activity>`) and shows it again with its old state. For Login that would bring back
 * what was typed and the red errors. When the page gets hidden, the cleanup below changes the
 * key, so the form (values, errors, password shown or hidden) is new when you come back.
 */
export function LoginForm() {
  const [formKey, setFormKey] = useState(0)
  // Once logged in (here, or already before opening the page): go to ?redirect= or Home.
  useLeaveWhenLoggedIn()

  useLayoutEffect(() => {
    return () => setFormKey((key) => key + 1)
  }, [])

  return <LoginFormFields key={formKey} />
}

/**
 * The "Returning customers" form: email, password, FORGOT PASSWORD and LOGIN.
 * It is a client component because it keeps what is typed and checks it as you go.
 *
 * LOGIN is always clickable. A field's error shows once the field has been left, and goes away
 * as soon as the value is fixed. Clicking LOGIN checks every field: if any is wrong, all errors
 * show, the first wrong field gets focus, and nothing is sent.
 *
 * When the fields are fine, LOGIN sends them to the API (the button reads "Logging in..."). On
 * success `useLeaveWhenLoggedIn` moves on. On failure the API's message shows: under a field
 * when it names one, otherwise under the password, next to FORGOT PASSWORD ("Invalid E-mail
 * or Password", or "Something went wrong" for too many requests, a server error or no network).
 * Editing a field hides the API message again.
 */
function LoginFormFields() {
  const { login } = useAuth()
  const [values, setValues] = useState<LoginValues>({ email: "", password: "" })
  const [leftFields, setLeftFields] = useState<Partial<Record<keyof LoginValues, boolean>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Messages from the API after LOGIN: per field, and one for the whole form.
  const [apiFieldErrors, setApiFieldErrors] = useState<Partial<Record<keyof LoginValues, string>>>(
    {}
  )
  const [formError, setFormError] = useState<string | null>(null)
  // An error the visitor can't fix here (500, 429, no network): shown in a popup instead.
  const [popupMessage, setPopupMessage] = useState<string | null>(null)
  const inputRefs = useRef<Partial<Record<keyof LoginValues, HTMLInputElement | null>>>({})

  const errors = getLoginErrors(values)

  function setValue(field: keyof LoginValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    // The visitor is fixing it: hide the API's message for this field and the form message.
    setApiFieldErrors((current) => ({ ...current, [field]: undefined }))
    setFormError(null)
  }

  /** The browser check's message wins; otherwise the API's message from the last LOGIN. */
  function errorFor(field: keyof LoginValues) {
    return (leftFields[field] ? errors[field] : null) ?? apiFieldErrors[field] ?? null
  }

  function markLeft(field: keyof LoginValues) {
    setLeftFields((current) => ({ ...current, [field]: true }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const firstInvalidField = getFirstInvalidField(errors, LOGIN_FIELDS)
    if (firstInvalidField) {
      // Show every field's error, not only the ones already left.
      setLeftFields({ email: true, password: true })
      inputRefs.current[firstInvalidField]?.focus()
      return
    }

    setIsSubmitting(true)
    setApiFieldErrors({})
    setFormError(null)
    try {
      await login(values.email.trim(), values.password)
      // Success: the button keeps "Logging in..." until useLeaveWhenLoggedIn moves on.
    } catch (error) {
      const errorDetails = getApiErrorDetails(error)
      const fieldErrors = toFormFieldErrors(errorDetails.fieldErrors, LOGIN_API_FIELDS)
      if (errorDetails.display === "popup") setPopupMessage(errorDetails.message)
      else if (Object.keys(fieldErrors).length > 0) setApiFieldErrors(fieldErrors)
      else setFormError(errorDetails.message)
      setIsSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className={styles.form}>
      <TextField
        ref={(input) => {
          inputRefs.current.email = input
        }}
        label="Email"
        type="email"
        placeholder="Enter email"
        autoComplete="email"
        value={values.email}
        onChange={(value) => setValue("email", value)}
        onBlur={() => markLeft("email")}
        error={errorFor("email")}
      />
      <TextField
        ref={(input) => {
          inputRefs.current.password = input
        }}
        label="Password"
        type="password"
        placeholder="Enter password"
        autoComplete="current-password"
        value={values.password}
        onChange={(value) => setValue("password", value)}
        onBlur={() => markLeft("password")}
        error={errorFor("password")}
      />

      {/* One row under the password: the API's message on the left, FORGOT PASSWORD on the right. */}
      <div className={styles.passwordFooter}>
        {formError && (
          <p role="alert" className={styles.formError}>
            {formError}
          </p>
        )}
        {/* PLACEHOLDER link: Figma has no Forgot Password page. */}
        <Link href="#" className={styles.forgotLink}>
          Forgot Password
        </Link>
      </div>

      <Button type="submit" variant="primary" size="cta-sm" disabled={isSubmitting}>
        {isSubmitting ? "Logging in..." : "Login"}
      </Button>

      {/* Mounted only while there is an error, so every new error opens a fresh popup. CLOSE
          only: the visitor presses the button again when ready. */}
      {popupMessage && (
        <ApiErrorDialog
          message={popupMessage}
          canTryAgain={false}
          onClose={() => setPopupMessage(null)}
        />
      )}
    </form>
  )
}
