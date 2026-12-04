"use client"

import { useLayoutEffect, useRef, useState, type FormEvent } from "react"
import Link from "next/link"

import { TextField } from "@/components/TextField/TextField"
import { Button } from "@/components/ui/button"
import {
  getFirstInvalidField,
  getLoginErrors,
  LOGIN_FIELDS,
  type LoginValues,
} from "@/lib/auth/validation.utils"

import { styles } from "./LoginScreen.styles"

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
 */
function LoginFormFields() {
  const [values, setValues] = useState<LoginValues>({ email: "", password: "" })
  const [leftFields, setLeftFields] = useState<Partial<Record<keyof LoginValues, boolean>>>({})
  const inputRefs = useRef<Partial<Record<keyof LoginValues, HTMLInputElement | null>>>({})

  const errors = getLoginErrors(values)

  function setValue(field: keyof LoginValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function markLeft(field: keyof LoginValues) {
    setLeftFields((current) => ({ ...current, [field]: true }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const firstInvalidField = getFirstInvalidField(errors, LOGIN_FIELDS)
    if (firstInvalidField) {
      // Show every field's error, not only the ones already left.
      setLeftFields({ email: true, password: true })
      inputRefs.current[firstInvalidField]?.focus()
      return
    }

    // TODO (Auth phase): POST /login with { email, password }, save the access token, then
    // continue to checkout. Show the API error ("Invalid E-mail or Password") above LOGIN.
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
        error={leftFields.email ? errors.email : null}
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
        error={leftFields.password ? errors.password : null}
      />

      {/* PLACEHOLDER link: Figma has no Forgot Password page. */}
      <Link href="#" className={styles.forgotLink}>
        Forgot Password
      </Link>

      <Button type="submit" variant="primary" size="cta-sm">
        Login
      </Button>
    </form>
  )
}
