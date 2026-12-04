"use client"

import { useId, useLayoutEffect, useState, type FormEvent } from "react"
import Link from "next/link"

import { TextField } from "@/components/TextField/TextField"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  getRegisterErrors,
  isFormValid,
  PASSWORD_RULES,
  type RegisterValues,
} from "@/lib/auth/validation.utils"
import { cn } from "@/lib/utils"

import { styles } from "./RegisterScreen.styles"

/**
 * Starts the Register form fresh on every visit, same as Login.
 *
 * With Cache Components, Next.js hides a page you leave (React `<Activity>`) instead of
 * unmounting it, so its old state would come back. When the page gets hidden, the cleanup below
 * changes the key, so the form (values, errors, tick box, password shown or hidden) is new when
 * you come back.
 */
export function RegisterForm() {
  const [formKey, setFormKey] = useState(0)

  useLayoutEffect(() => {
    return () => setFormKey((key) => key + 1)
  }, [])

  return <RegisterFormFields key={formKey} />
}

/**
 * The Register form. It is a client component because it keeps what is typed and checks it as
 * you go. An error shows once its field has been left; REGISTER stays disabled until every
 * field is fine. The promotions tick box is optional.
 */
function RegisterFormFields() {
  const promotionsId = useId()
  const [values, setValues] = useState<RegisterValues>({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  })
  const [leftFields, setLeftFields] = useState<Partial<Record<keyof RegisterValues, boolean>>>({})
  // Not sent anywhere yet: the API's /register has no field for it.
  const [wantsPromotions, setWantsPromotions] = useState(false)

  const errors = getRegisterErrors(values)
  const canSubmit = isFormValid(errors)

  function setValue(field: keyof RegisterValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function markLeft(field: keyof RegisterValues) {
    setLeftFields((current) => ({ ...current, [field]: true }))
  }

  function errorFor(field: keyof RegisterValues) {
    return leftFields[field] ? errors[field] : null
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // TODO (Auth phase): POST /register with { email, password, first_name, last_name }, save
    // the access token, then continue to checkout. Show API errors ("E-mail already taken").
  }

  return (
    <form noValidate onSubmit={handleSubmit} className={styles.form}>
      <TextField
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
        label="Create Password"
        type="password"
        placeholder="Enter password"
        autoComplete="new-password"
        value={values.password}
        onChange={(value) => setValue("password", value)}
        onBlur={() => markLeft("password")}
        error={errorFor("password")}
        hint={
          <>
            <p>Password must contain:</p>
            <ul className={styles.passwordRules}>
              {PASSWORD_RULES.map((rule) => (
                <li key={rule.label}>{rule.label}</li>
              ))}
            </ul>
          </>
        }
      />

      <div className={cn(styles.nameRow, styles.nameRowDesktop)}>
        <TextField
          label="First Name"
          placeholder="Enter first name"
          autoComplete="given-name"
          value={values.firstName}
          onChange={(value) => setValue("firstName", value)}
          onBlur={() => markLeft("firstName")}
          error={errorFor("firstName")}
        />
        <TextField
          label="Last Name"
          placeholder="Enter last name"
          autoComplete="family-name"
          value={values.lastName}
          onChange={(value) => setValue("lastName", value)}
          onBlur={() => markLeft("lastName")}
          error={errorFor("lastName")}
        />
      </div>

      <div className={styles.promotionsRow}>
        <Checkbox
          id={promotionsId}
          checked={wantsPromotions}
          variant="square"
          onCheckedChange={(checked) => setWantsPromotions(checked === true)}
        />
        <Label htmlFor={promotionsId} className={styles.promotionsLabel}>
          Send me latest info & promotions about Union Bakery
        </Label>
      </div>

      <Button type="submit" variant="primary" size="cta-sm" disabled={!canSubmit}>
        Register
      </Button>

      <p className={styles.terms}>
        By signing up, you agree to our{" "}
        {/* PLACEHOLDER links: no Terms or Privacy page planned (same as the footer). */}
        <Link href="#" className={styles.termsLink}>
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="#" className={styles.termsLink}>
          Privacy Policy
        </Link>
      </p>
    </form>
  )
}
