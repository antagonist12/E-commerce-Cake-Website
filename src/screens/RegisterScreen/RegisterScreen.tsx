import Link from "next/link"

import { AuthCard } from "@/components/AuthCard/AuthCard"
import { cn } from "@/lib/utils"

import { RegisterForm } from "./RegisterForm"
import { styles } from "./RegisterScreen.styles"

/**
 * Figma "Register". Opened from REGISTER on the Login page.
 * One box: email, password (with its rules), first and last name, the promotions tick box,
 * REGISTER and the terms line. Under it, a link back to Login (not in Figma).
 */
export function RegisterScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <AuthCard
        title="New Customers"
        description="Create an account for seamless checkout experience & access to your order history"
      >
        <RegisterForm />

        {/* Not in Figma (Adit's request): a way back to Login. */}
        <p className={styles.loginPrompt}>
          Already have an account?{" "}
          <Link href="/login" className={styles.loginLink}>
            Log in
          </Link>
        </p>
      </AuthCard>
    </div>
  )
}
