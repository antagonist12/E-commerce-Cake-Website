import Link from "next/link"

import { AuthCard } from "@/components/AuthCard/AuthCard"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { LoginForm } from "./LoginForm"
import { styles } from "./LoginScreen.styles"

/**
 * Figma "Login/Register". Comes after PROCEED TO CHECKOUT
 * in the cart panel. Two boxes: log in for returning customers, and a REGISTER button that
 * goes to /register for new ones.
 */
export function LoginScreen() {
  return (
    <div className={cn(styles.root, styles.rootDesktop)}>
      <AuthCard
        title="Returning Customers"
        description="If you already have an account, please log in to continue"
      >
        <LoginForm />
      </AuthCard>

      <AuthCard
        title="New Customers"
        description="Create an account for seamless checkout experience & access to your order history"
      >
        <Button asChild variant="primary" size="cta-sm" className={styles.registerButton}>
          <Link href="/register">Register</Link>
        </Button>
      </AuthCard>
    </div>
  )
}
