import type { FeatureRoutes } from '../types'
import { LoginPage } from './auth/LoginPage'
import { ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage } from './auth/PasswordPages'
import { RegisterPage } from './auth/RegisterPage'
import { OnboardingPage } from './onboarding/OnboardingPage'
import { SecurityPage } from './security/SecurityPage'
import { SettingsPage } from './settings/SettingsPage'
import { SupportPage } from './support/SupportPage'
import { WalletsPage } from './wallets/WalletsPage'

// Comptes : connexion, inscription, mot de passe, vérification d'e-mail,
// onboarding, portefeuilles, paramètres, sécurité et assistance.
export const routes: FeatureRoutes = {
  auth: [
    { path: 'login', element: <LoginPage /> },
    { path: 'register', element: <RegisterPage /> },
    { path: 'forgot-password', element: <ForgotPasswordPage /> },
    { path: 'reset-password', element: <ResetPasswordPage /> },
    { path: 'verify-email', element: <VerifyEmailPage /> },
  ],
  merchant: [
    { path: 'onboarding', element: <OnboardingPage /> },
    { path: 'wallets', element: <WalletsPage /> },
    { path: 'settings', element: <SettingsPage /> },
    { path: 'security', element: <SecurityPage /> },
    { path: 'support', element: <SupportPage /> },
  ],
}
