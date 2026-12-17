import React, { useEffect, useState, useRef } from 'react'
import { AlertCircle, RefreshCw, CheckCircle2, ArrowRight } from 'lucide-react'
import { authService, validateRedirectRoute, type AppSession } from '../../../services/authService.ts'
import { profileService } from '../../../services/profileService.ts'
import { useAuth } from '../../../app/providers/AuthContext.tsx'
import { useApp } from '../../../app/providers/AppContext.ts'

export interface AuthCallbackViewProps {
  onSuccess?: (targetRoute: string) => void
  onCancel?: () => void
}

export const AuthCallbackView: React.FC<AuthCallbackViewProps> = ({
  onSuccess,
  onCancel,
}) => {
  const { refreshProfile } = useAuth()
  const { setCurrentRoute } = useApp()

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [destination, setDestination] = useState<string>('dashboard')

  const isProcessingRef = useRef<boolean>(false)
  const isHandledRef = useRef<boolean>(false)

  useEffect(() => {
    let isMounted = true

    const processOAuthCallback = async () => {
      if (isProcessingRef.current || isHandledRef.current) return
      isProcessingRef.current = true

      const parsed = authService.parseOAuthCallback()
      const target = validateRedirectRoute(parsed.targetRoute)
      setDestination(target)

      if (parsed.hasError) {
        if (!isMounted) return
        setStatus('error')
        setErrorMessage(
          parsed.errorMessage || 'Google sign-in was cancelled or encountered an error.',
        )
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, document.title, '/auth')
        }
        try {
          localStorage.removeItem('prbuilder_auth_redirect')
        } catch {
          // ignore
        }
        isProcessingRef.current = false
        return
      }

      try {
        const { session } = await authService.getSession()
        let activeSession: AppSession | null = session

        if (!activeSession) {
          activeSession = await new Promise<AppSession | null>((resolve) => {
            const sub = authService.onAuthStateChange((_event, nextSession) => {
              if (nextSession) {
                sub.unsubscribe()
                resolve(nextSession)
              }
            })
            setTimeout(() => {
              sub.unsubscribe()
              resolve(null)
            }, 2500)
          })
        }

        if (!activeSession?.user) {
          if (!isMounted) return
          setStatus('error')
          setErrorMessage('No active Google authentication session found. Redirecting to sign in...')
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.history.replaceState({}, document.title, '/auth')
            }
            if (onCancel) onCancel()
            else setCurrentRoute('auth')
          }, 1200)
          isProcessingRef.current = false
          return
        }

        await profileService.syncProfileWithAuthUser(activeSession.user)
        await refreshProfile()

        if (!isMounted) return

        isHandledRef.current = true
        setStatus('success')

        try {
          localStorage.removeItem('prbuilder_auth_redirect')
        } catch {
          // ignore
        }

        if (typeof window !== 'undefined') {
          const cleanUrl = target === 'dashboard' ? '/dashboard' : `/${target}`
          window.history.replaceState({}, document.title, cleanUrl)
        }

        setTimeout(() => {
          if (!isMounted) return
          if (onSuccess) {
            onSuccess(target)
          } else {
            setCurrentRoute(target as Parameters<typeof setCurrentRoute>[0])
          }
        }, 700)
      } catch (err: unknown) {
        console.error('Auth callback processing error:', err)
        if (!isMounted) return
        setStatus('error')
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to complete Google sign-in. Please try again.'
        setErrorMessage(message)
      } finally {
        isProcessingRef.current = false
      }
    }

    processOAuthCallback()

    return () => {
      isMounted = false
    }
  }, [onSuccess, onCancel, refreshProfile, setCurrentRoute])

  return (
    <div className="min-h-[420px] flex flex-col items-center justify-center p-8 text-center">
      {status === 'verifying' && (
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
            <RefreshCw className="w-6 h-6 text-[#2563EB] animate-spin" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Completing Google Sign-In...</h2>
            <p className="text-sm text-[#64748B] mt-1">
              Verifying your Firebase session and preparing your workspace.
            </p>
          </div>
        </div>
      )}

      {status === 'success' && (
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Signed in successfully</h2>
            <p className="text-sm text-[#64748B] mt-1">
              Redirecting to <span className="font-semibold text-[#0F172A]">/{destination}</span>...
            </p>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="flex flex-col items-center gap-4 max-w-md">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-rose-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Sign-In Interrupted</h2>
            <p className="text-sm text-[#64748B] mt-1">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onCancel) onCancel()
              else setCurrentRoute('auth')
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            <span>Return to Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
