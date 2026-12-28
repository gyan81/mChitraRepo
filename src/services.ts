export type AuthInput = { name?: string; email: string; mobile?: string; address?: string; password: string; mode: 'signin' | 'signup' }
export type AuthUser = { id: string; name: string; email: string }

// Replace this adapter with a trusted identity provider. The prototype never
// stores a password and deliberately cannot claim successful authentication.
export interface AuthService { authenticate(input: AuthInput): Promise<AuthUser> }
export const authService: AuthService = {
  async authenticate() {
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    throw new Error('Authentication is not connected yet. Your details were not sent or saved.')
  },
}

export interface CheckoutService { begin(paintingId: string, user: AuthUser): Promise<void> }
export const checkoutService: CheckoutService = {
  async begin() {
    throw new Error('Checkout is a demo placeholder. No order or payment was created.')
  },
}
