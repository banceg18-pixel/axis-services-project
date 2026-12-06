// Mode démo : authentification (connexion, inscription, 2FA, mot de passe, préférences).

import { BusinessResource } from './resources'
import { DEMO_ADMIN, defaultPreferences, newBusiness, nowIso, ulid, type MockUser } from './db'
import { NO_CONTENT, created, currentUser, fail, invalid, route, type MockRequest } from './server'

const ALL_ADMIN_PERMISSIONS = [
  'dashboard.view',
  'merchants.view',
  'merchants.manage',
  'payments.view',
  'payments.reconcile',
  'finance.view',
  'finance.manage',
  'fees.manage',
  'settings.manage',
  'staff.manage',
  'audit.view',
]

/** Contenu de GET /api/auth/me (MeController::show). */
export function sessionPayload(req: MockRequest, user: MockUser) {
  const business = req.db.businesses.find((b) => b.id === user.business_id) ?? null
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      email_verified: user.email_verified,
      two_factor_enabled: user.two_factor,
      is_staff: user.is_staff,
      admin_role: user.admin_role,
      admin_permissions: user.is_staff ? ALL_ADMIN_PERMISSIONS : [],
      requires_two_factor_setup: user.is_staff && !user.two_factor,
    },
    business: business ? BusinessResource(business) : null,
    membership_role: business ? 'owner' : null,
  }
}

function str(req: MockRequest, key: string): string {
  const value = req.body[key]
  return typeof value === 'string' ? value.trim() : ''
}

function findByEmail(req: MockRequest, email: string) {
  return req.db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
}

/** Code 2FA accepté en démo : celui du compte administrateur de démonstration. */
const DEMO_CODE = DEMO_ADMIN.code

function requirePassword(req: MockRequest, user: MockUser, field = 'password') {
  if (str(req, field) !== user.password) invalid(field, 'Le mot de passe est incorrect.')
}

export function register(): void {
  route('GET', '/api/auth/providers', () => ({ data: { google: true } }))

  route('GET', '/api/auth/me', (req) => ({ data: sessionPayload(req, currentUser(req)) }))

  route('POST', '/api/auth/login', (req) => {
    const email = str(req, 'email')
    const user = findByEmail(req, email)
    if (!user || user.password !== String(req.body.password ?? '')) {
      invalid('email', 'Ces identifiants ne correspondent à aucun compte.')
    }
    if (user!.two_factor) {
      req.db.pending_two_factor_user_id = user!.id
      return { two_factor: true }
    }
    req.db.session_user_id = user!.id
    return NO_CONTENT
  })

  route('POST', '/api/auth/two-factor-challenge', (req) => {
    const user = req.db.users.find((u) => u.id === req.db.pending_two_factor_user_id)
    if (!user) fail(422, 'La session de connexion a expiré. Recommencez.', 'two_factor_expired')
    const code = str(req, 'code')
    const recovery = str(req, 'recovery_code')
    if (code !== DEMO_CODE && !recovery) invalid('code', `Code invalide. En démo, le code est ${DEMO_CODE}.`)
    req.db.pending_two_factor_user_id = null
    req.db.session_user_id = user!.id
    return NO_CONTENT
  })

  route('POST', '/api/auth/logout', (req) => {
    req.db.session_user_id = null
    return NO_CONTENT
  })

  route('POST', '/api/auth/register', (req) => {
    const name = str(req, 'name')
    const email = str(req, 'email').toLowerCase()
    const password = String(req.body.password ?? '')
    if (!name) invalid('name', 'Le nom est obligatoire.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) invalid('email', 'Adresse e-mail invalide.')
    if (findByEmail(req, email)) invalid('email', 'Cette adresse e-mail est déjà utilisée.')
    if (password.length < 12) invalid('password', 'Le mot de passe doit contenir au moins 12 caractères.')
    if (password !== req.body.password_confirmation) invalid('password', 'La confirmation ne correspond pas.')
    if (!req.body.terms) invalid('terms', "Vous devez accepter les conditions d'utilisation.")

    const business = newBusiness(str(req, 'business_name') || 'Mon entreprise')
    const user: MockUser = {
      id: ulid(),
      name,
      email,
      password,
      email_verified: false,
      two_factor: false,
      is_staff: false,
      admin_role: null,
      business_id: business.id,
      google: false,
      created_at: nowIso(),
      notification_preferences: defaultPreferences(),
    }
    req.db.businesses.push(business)
    req.db.users.push(user)
    req.db.session_user_id = user.id
    return created({})
  })

  // Connexion Google simulée (bouton « Continuer avec Google » en mode démo).
  route('POST', '/api/demo/google', (req) => {
    const email = 'google.demo@kassa.test'
    let user = findByEmail(req, email)
    if (!user) {
      const business = newBusiness('Mon entreprise')
      user = {
        id: ulid(),
        name: 'Utilisateur Google',
        email,
        password: crypto.randomUUID(),
        email_verified: true,
        two_factor: false,
        is_staff: false,
        admin_role: null,
        business_id: business.id,
        google: true,
        created_at: nowIso(),
        notification_preferences: defaultPreferences(),
      }
      req.db.businesses.push(business)
      req.db.users.push(user)
    }
    req.db.session_user_id = user.id
    const business = req.db.businesses.find((b) => b.id === user!.business_id)
    return { redirect: business?.onboarding_completed_at ? '/app' : '/app/onboarding' }
  })

  route('POST', '/api/auth/forgot-password', (req) => {
    if (!str(req, 'email')) invalid('email', "L'adresse e-mail est obligatoire.")
    return { message: 'Si un compte existe, un lien de réinitialisation a été envoyé (simulé en démo).' }
  })

  route('POST', '/api/auth/reset-password', (req) => {
    const user = findByEmail(req, String(req.body.email ?? ''))
    const password = String(req.body.password ?? '')
    if (password.length < 12) invalid('password', 'Le mot de passe doit contenir au moins 12 caractères.')
    if (user) user.password = password
    return { message: 'Votre mot de passe a été réinitialisé.' }
  })

  route('POST', '/api/auth/email/verification-notification', (req) => {
    const user = currentUser(req)
    user.email_verified = true
    return { message: 'Adresse vérifiée automatiquement en mode démo.' }
  })

  route('GET', '/api/auth/email/verify/:id/:hash', (req) => {
    currentUser(req).email_verified = true
    return { message: 'Adresse e-mail vérifiée.' }
  })

  route('PUT', '/api/auth/user/password', (req) => {
    const user = currentUser(req)
    requirePassword(req, user, 'current_password')
    const password = String(req.body.password ?? '')
    if (password.length < 12) invalid('password', 'Le mot de passe doit contenir au moins 12 caractères.')
    if (password !== req.body.password_confirmation) invalid('password', 'La confirmation ne correspond pas.')
    user.password = password
    return NO_CONTENT
  })

  route('POST', '/api/auth/user/confirm-password', (req) => {
    requirePassword(req, currentUser(req))
    return NO_CONTENT
  })

  route('POST', '/api/auth/logout-other-devices', (req) => {
    requirePassword(req, currentUser(req))
    return { message: 'Les autres sessions ont été déconnectées.' }
  })

  route('POST', '/api/auth/user/two-factor-authentication', (req) => {
    currentUser(req)
    return NO_CONTENT
  })

  route('GET', '/api/auth/user/two-factor-qr-code', (req) => {
    currentUser(req)
    return {
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" fill="#f7f7f7"/><text x="80" y="76" font-size="12" text-anchor="middle" fill="#041319">QR code de démo</text><text x="80" y="96" font-size="12" text-anchor="middle" fill="#45474d">code : ' + DEMO_CODE + '</text></svg>',
      url: 'otpauth://totp/Kassa:demo?secret=DEMO',
    }
  })

  route('POST', '/api/auth/user/confirmed-two-factor-authentication', (req) => {
    const user = currentUser(req)
    if (str(req, 'code') !== DEMO_CODE) invalid('code', `Code invalide. En démo, le code est ${DEMO_CODE}.`)
    user.two_factor = true
    return NO_CONTENT
  })

  route('GET', '/api/auth/user/two-factor-recovery-codes', (req) => {
    currentUser(req)
    return Array.from({ length: 8 }, (_, i) => `demo-${String(i + 1).padStart(2, '0')}-${ulid().slice(-8)}`)
  })

  route('DELETE', '/api/auth/user/two-factor-authentication', (req) => {
    currentUser(req).two_factor = false
    return NO_CONTENT
  })

  route('GET', '/api/auth/notification-preferences', (req) => ({ data: currentUser(req).notification_preferences }))

  route('PUT', '/api/auth/notification-preferences', (req) => {
    const user = currentUser(req)
    for (const [key, value] of Object.entries(req.body)) {
      if (typeof value === 'boolean') user.notification_preferences[key] = value
    }
    const business = req.db.businesses.find((b) => b.id === user.business_id)
    if (business && !business.onboarding_steps_done.includes('notifications')) business.onboarding_steps_done.push('notifications')
    return { data: user.notification_preferences }
  })
}
