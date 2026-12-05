import { AuthCard } from "@/components/AuthCard/AuthCard"
import { AuthSwitchLink } from "@/components/AuthSwitchLink/AuthSwitchLink"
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
      {/* One h1 per page; Figma shows no page title, so it is for screen readers only. */}
      <h1 className="sr-only">Login</h1>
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
          {/* Keeps ?redirect=, so after registering the visitor still goes where they were going. */}
          <AuthSwitchLink href="/register">Register</AuthSwitchLink>
        </Button>
      </AuthCard>
    </div>
  )
}
