import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword,
  sendEmailVerification,
  updateProfile as firebaseUpdateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../lib/firebase.ts'

export interface AppUser {
  id: string
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  emailVerified: boolean
  created_at: string
  user_metadata: {
    display_name?: string
    full_name?: string
    name?: string
    avatar_url?: string | null
    picture?: string | null
    headline?: string
    role?: string
    [key: string]: unknown
  }
  app_metadata: {
    provider?: string
    role?: string
    [key: string]: unknown
  }
}

export interface AppSession {
  user: AppUser
  access_token: string
}

export interface AuthResponse<T = unknown> {
  data: T | null
  error: Error | null
}

export const VALID_APPLICATION_ROUTES = [
  'home',
  'dashboard',
  'builder',
  'resume',
  'portfolio',
  'publish',
  'portfolio-preview',
  'settings',
  'admin',
] as const

export type ValidApplicationRoute = (typeof VALID_APPLICATION_ROUTES)[number]

export function toAppUser(fbUser: FirebaseUser): AppUser {
  const providerId = fbUser.providerData?.[0]?.providerId || 'password'
  return {
    id: fbUser.uid,
    uid: fbUser.uid,
    email: fbUser.email,
    displayName: fbUser.displayName,
    photoURL: fbUser.photoURL,
    emailVerified: fbUser.emailVerified,
    created_at: fbUser.metadata?.creationTime
      ? new Date(fbUser.metadata.creationTime).toISOString()
      : new Date().toISOString(),
    user_metadata: {
      display_name: fbUser.displayName || undefined,
      full_name: fbUser.displayName || undefined,
      name: fbUser.displayName || undefined,
      avatar_url: fbUser.photoURL,
      picture: fbUser.photoURL,
    },
    app_metadata: {
      provider: providerId,
    },
  }
}

function mapFirebaseAuthError(err: unknown): Error {
  const code = (err as { code?: string })?.code || ''
  const message = (err as { message?: string })?.message || 'Authentication failed.'

  switch (code) {
    case 'auth/email-already-in-use':
      return new Error('An account with this email already exists. Please sign in instead.')
    case 'auth/invalid-email':
      return new Error('Please enter a valid email address.')
    case 'auth/weak-password':
      return new Error('Password should be at least 6 characters long.')
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return new Error('Invalid email or password. Please check your credentials and try again.')
    case 'auth/too-many-requests':
      return new Error('Too many attempts. Please wait a moment and try again.')
    case 'auth/popup-closed-by-user':
      return new Error('Google sign-in was cancelled.')
    case 'auth/popup-blocked':
      return new Error('Browser blocked the Google sign-in popup. Please allow popups or try again.')
    case 'auth/unauthorized-domain':
      return new Error('This domain is not authorized for Google Sign-In in Firebase Console.')
    default:
      return err instanceof Error ? err : new Error(message)
  }
}

/**
 * Validates a redirect destination route, strictly mitigating open-redirect vulnerabilities.
 * Only permits known, safe internal application paths. Defaults to 'dashboard'.
 */
export function validateRedirectRoute(route: string | null | undefined): string {
  if (!route || typeof route !== 'string') return 'dashboard'
  const trimmed = route.trim()

  if (
    trimmed.includes('://') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('\\\\') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.includes('/') ||
    trimmed.includes('\\')
  ) {
    return 'dashboard'
  }

  const isKnown = VALID_APPLICATION_ROUTES.includes(trimmed as ValidApplicationRoute)
  if (!isKnown) return 'dashboard'

  if (trimmed === 'home') return 'dashboard'

  return trimmed
}

export const getAuthRedirectBaseUrl = (): string => {
  if (typeof window !== 'undefined' && window.location?.origin) {
    const origin = window.location.origin
    if (!origin.includes('prelevate') && !origin.includes('example.com')) {
      return origin
    }
  }
  const envUrl = import.meta.env.VITE_APP_URL
  if (
    envUrl &&
    typeof envUrl === 'string' &&
    envUrl.trim() &&
    !envUrl.includes('example.com') &&
    !envUrl.includes('prelevate')
  ) {
    return envUrl.trim().replace(/\/$/, '')
  }
  return 'https://www.prbuilder.xyz'
}

export const authService = {
  /**
   * Register a new student account using email and password.
   */
  async signUp(
    email: string,
    password: string,
    displayName?: string,
  ): Promise<AuthResponse<{ user: AppUser | null; session: AppSession | null }>> {
    if (!isFirebaseConfigured()) {
      return {
        data: null,
        error: new Error('Firebase is not configured.'),
      }
    }

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      const resolvedName = (displayName || email.split('@')[0] || 'Student Builder').trim()
      if (resolvedName) {
        await firebaseUpdateProfile(cred.user, { displayName: resolvedName }).catch(() => {})
      }
      await sendEmailVerification(cred.user).catch(() => {})

      const appUser = toAppUser(cred.user)
      const token = await cred.user.getIdToken()
      return {
        data: {
          user: appUser,
          session: { user: appUser, access_token: token },
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Authenticate student with email and password.
   */
  async signIn(
    email: string,
    password: string,
  ): Promise<AuthResponse<{ user: AppUser; session: AppSession }>> {
    if (!isFirebaseConfigured()) {
      return {
        data: null,
        error: new Error('Firebase is not configured.'),
      }
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, email, password)
      const appUser = toAppUser(cred.user)
      const token = await cred.user.getIdToken()
      return {
        data: {
          user: appUser,
          session: { user: appUser, access_token: token },
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Sign out current student session.
   */
  async signOut(): Promise<{ error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { error: null }
    }
    try {
      await firebaseSignOut(auth)
      return { error: null }
    } catch (err) {
      return { error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Request password reset email.
   */
  async resetPassword(email: string): Promise<{ error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return {
        error: new Error('Firebase is not configured. Password reset is not available.'),
      }
    }

    try {
      await sendPasswordResetEmail(auth, email)
      return { error: null }
    } catch (err) {
      return { error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Update current user's password.
   */
  async updatePassword(password: string): Promise<AuthResponse<{ user: AppUser | null }>> {
    if (!isFirebaseConfigured() || !auth.currentUser) {
      return {
        data: null,
        error: new Error('No authenticated user session found.'),
      }
    }

    try {
      await firebaseUpdatePassword(auth.currentUser, password)
      return { data: { user: toAppUser(auth.currentUser) }, error: null }
    } catch (err) {
      return { data: null, error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Resend signup verification confirmation email.
   */
  async resendVerificationEmail(_email?: string): Promise<{ error: Error | null }> {
    if (!isFirebaseConfigured() || !auth.currentUser) {
      return {
        error: new Error('Please sign in first to resend the verification email.'),
      }
    }

    try {
      await sendEmailVerification(auth.currentUser)
      return { error: null }
    } catch (err) {
      return { error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Authenticate student with Google OAuth via Firebase popup.
   */
  async signInWithGoogle(options?: { targetRoute?: string }): Promise<{
    user?: AppUser
    targetRoute?: string
    error: Error | null
  }> {
    if (!isFirebaseConfigured()) {
      return {
        error: new Error('Firebase is not configured.'),
      }
    }

    const targetRoute = validateRedirectRoute(options?.targetRoute)
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('prbuilder_auth_redirect', targetRoute)
      } catch {
        // ignore
      }
    }

    try {
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({ prompt: 'select_account' })
      const cred = await signInWithPopup(auth, provider)
      return {
        user: toAppUser(cred.user),
        targetRoute,
        error: null,
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || ''
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        try {
          const provider = new GoogleAuthProvider()
          provider.setCustomParameters({ prompt: 'select_account' })
          await signInWithRedirect(auth, provider)
          return { targetRoute, error: null }
        } catch (redirectErr) {
          return { error: mapFirebaseAuthError(redirectErr) }
        }
      }
      return { error: mapFirebaseAuthError(err) }
    }
  },

  parseOAuthCallback(): {
    isCallback: boolean
    hasError: boolean
    errorMessage: string | null
    targetRoute: string
  } {
    if (typeof window === 'undefined') {
      return { isCallback: false, hasError: false, errorMessage: null, targetRoute: 'dashboard' }
    }

    const pathname = window.location.pathname
    const searchParams = new URLSearchParams(window.location.search)
    const isCallbackPath = pathname === '/auth/callback' || pathname.startsWith('/auth/callback')

    if (!isCallbackPath) {
      return { isCallback: false, hasError: false, errorMessage: null, targetRoute: 'dashboard' }
    }

    let rawTarget = searchParams.get('redirect') || ''
    if (!rawTarget) {
      try {
        rawTarget = localStorage.getItem('prbuilder_auth_redirect') || 'dashboard'
      } catch {
        rawTarget = 'dashboard'
      }
    }

    return {
      isCallback: true,
      hasError: false,
      errorMessage: null,
      targetRoute: validateRedirectRoute(rawTarget),
    }
  },

  parseAuthUrl(): {
    isOAuthCallback: boolean
    isRecovery: boolean
    isSignupConfirmation: boolean
    isExpiredOtp: boolean
    hasError: boolean
    errorMessage: string | null
    errorCode: string | null
    targetRoute: string
  } {
    if (typeof window === 'undefined') {
      return {
        isOAuthCallback: false,
        isRecovery: false,
        isSignupConfirmation: false,
        isExpiredOtp: false,
        hasError: false,
        errorMessage: null,
        errorCode: null,
        targetRoute: 'dashboard',
      }
    }

    const pathname = window.location.pathname
    const searchParams = new URLSearchParams(window.location.search)
    const mode = searchParams.get('mode') || searchParams.get('type')
    const isCallbackPath = pathname === '/auth/callback' || pathname.startsWith('/auth/callback')
    const isRecovery =
      mode === 'resetPassword' ||
      mode === 'recovery' ||
      (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('prbuilder_auth_mode') === 'recovery')
    const isSignupConfirmation = mode === 'verifyEmail' || mode === 'signup'

    let rawTarget = searchParams.get('redirect') || ''
    if (!rawTarget) {
      try {
        rawTarget = localStorage.getItem('prbuilder_auth_redirect') || 'dashboard'
      } catch {
        rawTarget = 'dashboard'
      }
    }

    return {
      isOAuthCallback: isCallbackPath,
      isRecovery,
      isSignupConfirmation,
      isExpiredOtp: false,
      hasError: false,
      errorMessage: null,
      errorCode: null,
      targetRoute: validateRedirectRoute(rawTarget),
    }
  },

  /**
   * Fetch current active session.
   */
  async getSession(): Promise<{ session: AppSession | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { session: null, error: null }
    }
    try {
      await getRedirectResult(auth).catch(() => null)
      await auth.authStateReady()
      const fbUser = auth.currentUser
      if (!fbUser) return { session: null, error: null }
      const token = await fbUser.getIdToken()
      return {
        session: { user: toAppUser(fbUser), access_token: token },
        error: null,
      }
    } catch (err) {
      return { session: null, error: mapFirebaseAuthError(err) }
    }
  },

  /**
   * Fetch current user details.
   */
  async getCurrentUser(): Promise<AppUser | null> {
    if (!isFirebaseConfigured()) {
      return null
    }
    await auth.authStateReady()
    return auth.currentUser ? toAppUser(auth.currentUser) : null
  },

  /**
   * Subscribe to auth state transitions.
   */
  onAuthStateChange(callback: (event: string, session: AppSession | null) => void) {
    if (!isFirebaseConfigured()) {
      return { unsubscribe: () => {} }
    }

    let previousUid: string | null = null
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const token = await fbUser.getIdToken().catch(() => '')
        const appUser = toAppUser(fbUser)
        const event = previousUid ? 'TOKEN_REFRESHED' : 'SIGNED_IN'
        previousUid = fbUser.uid
        callback(event, { user: appUser, access_token: token })
      } else {
        const event = previousUid ? 'SIGNED_OUT' : 'INITIAL_SESSION'
        previousUid = null
        callback(event, null)
      }
    })

    return { unsubscribe }
  },
}
