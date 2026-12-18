import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore'
import { getStorage, type FirebaseStorage } from 'firebase/storage'
import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from 'firebase/analytics'

function envOrFallback(value: string | undefined, fallback: string, validator?: (v: string) => boolean): string {
  const cleaned = typeof value === 'string' ? value.trim().replace(/^['"]|['"]$/g, '') : ''
  if (!cleaned || cleaned.includes('your-') || cleaned.includes('here')) {
    return fallback
  }
  if (validator && !validator(cleaned)) {
    return fallback
  }
  return cleaned
}

const firebaseConfig = {
  apiKey: envOrFallback(
    import.meta.env.VITE_FIREBASE_API_KEY,
    'AIzaSyAikZuxeABzgc-XJUT1-VRyEZgLf7NZBeE',
    (v) => v.startsWith('AIza') && v.length >= 30,
  ),
  authDomain: envOrFallback(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, 'auth.prbuilder.xyz'),
  projectId: envOrFallback(import.meta.env.VITE_FIREBASE_PROJECT_ID, 'pr-builders'),
  storageBucket: envOrFallback(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET, 'pr-builders.firebasestorage.app'),
  messagingSenderId: envOrFallback(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID, '291777057582'),
  appId: envOrFallback(
    import.meta.env.VITE_FIREBASE_APP_ID,
    '1:291777057582:web:1a4eff14f6d8383769e0bf',
    (v) => v.includes(':web:'),
  ),
  measurementId: envOrFallback(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID, 'G-YPSR2CJ9GR'),
}

export const FIRESTORE_DATABASE_ID = import.meta.env.VITE_FIRESTORE_DATABASE_ID || 'pr-builders-db'

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId)
}

export const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
export const auth: Auth = getAuth(app)

let firestoreInstance: Firestore
try {
  firestoreInstance =
    typeof window !== 'undefined'
      ? initializeFirestore(
          app,
          { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) },
          FIRESTORE_DATABASE_ID,
        )
      : getFirestore(app, FIRESTORE_DATABASE_ID)
} catch {
  firestoreInstance = getFirestore(app, FIRESTORE_DATABASE_ID)
}
export const db: Firestore = firestoreInstance
export const storage: FirebaseStorage = getStorage(app)

let analyticsInstance: Analytics | null = null
if (typeof window !== 'undefined') {
  isAnalyticsSupported()
    .then((supported) => {
      if (supported) {
        analyticsInstance = getAnalytics(app)
      }
    })
    .catch(() => {
      // Analytics unavailable in this environment
    })
}

export { analyticsInstance as analytics }

/**
 * Returns the verified base public application URL.
 * Prioritizes window.location.origin during browser runtime,
 * strictly filters out deprecated 'prelevate' or mock 'example.com',
 * and defaults to 'https://prbuilder.xyz'.
 */
export function getBaseAppUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    const origin = window.location.origin.replace(/\/$/, '')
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
  return 'https://prbuilder.xyz'
}

/**
 * Generates public storage URL for avatars or project images.
 * Accepts either a full https URL or a Firebase Storage download/path reference.
 */
export function getPublicStorageUrl(
  _bucket: 'avatars' | 'project-images',
  path: string | null,
): string | null {
  if (!path) return null
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path
  }
  const encodedPath = encodeURIComponent(path)
  return `https://firebasestorage.googleapis.com/v0/b/${firebaseConfig.storageBucket}/o/${encodedPath}?alt=media`
}
