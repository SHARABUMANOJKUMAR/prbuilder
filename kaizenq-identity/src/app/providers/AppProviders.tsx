import React, { useState, useEffect, useCallback } from 'react'
import { AppContext } from './AppContext.ts'
import { AuthProvider } from './AuthContext.tsx'
import { getSubdomainFromHostname, isCustomDomainHost } from '../../lib/domainUtils.ts'
import { authService } from '../../services/authService.ts'

export const PUBLIC_SEO_ROUTES = [
  'ats-resume-builder',
  'ai-resume-builder',
  'developer-portfolio',
  'custom-domain',
  'for-students',
  'for-developers',
  'pricing',
  'about',
  'contact',
  'blog',
  'india',
  'global',
] as const

export const VALID_ROUTES = [
  'home',
  'auth',
  'dashboard',
  'builder',
  'resume',
  'portfolio',
  'publish',
  'portfolio-preview',
  'public-portfolio',
  'settings',
  'admin',
  'not-found',
  ...PUBLIC_SEO_ROUTES,
] as const

export type ValidRoute = (typeof VALID_ROUTES)[number]

export function sanitizeRoute(route: string | null | undefined): string {
  if (!route || typeof route !== 'string') return 'home'
  const trimmed = route.trim().replace(/^\/+/, '')
  if (
    trimmed.includes('://') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('\\\\') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.includes('\\')
  ) {
    return 'home'
  }
  if (trimmed.startsWith('blog/') && /^blog\/[a-z0-9-]+$/i.test(trimmed)) {
    return trimmed
  }
  if (trimmed.includes('/')) {
    return 'not-found'
  }
  return VALID_ROUTES.includes(trimmed as ValidRoute) ? trimmed : 'home'
}

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRoute, setCurrentRouteState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      // 1. Check if accessed via platform subdomain (e.g. username.prbuilder.in or username.localhost)
      const hostnameSubdomain = getSubdomainFromHostname(window.location.hostname)
      if (hostnameSubdomain) {
        return 'public-portfolio'
      }

      // 1b. Check if accessed via connected custom domain (e.g. example.com or portfolio.example.com)
      if (isCustomDomainHost(window.location.hostname)) {
        return 'public-portfolio'
      }

      // 2. Check path-based public portfolio route (/p/:slug)
      const pathname = window.location.pathname
      if (pathname.startsWith('/p/')) {
        return 'public-portfolio'
      }

      // 2b. Check admin route (/admin)
      if (pathname === '/admin' || pathname.startsWith('/admin/')) {
        return 'admin'
      }

      // 2c. Check auth route (/auth)
      if (pathname === '/auth' || pathname.startsWith('/auth/')) {
        const params = new URLSearchParams(window.location.search)
        const routeParam = params.get('route')
        const authUrl = authService.parseAuthUrl()
        if (
          routeParam &&
          routeParam !== 'auth' &&
          !authUrl.isOAuthCallback &&
          !authUrl.isRecovery &&
          !authUrl.isSignupConfirmation &&
          !authUrl.isExpiredOtp
        ) {
          return sanitizeRoute(routeParam)
        }
        return 'auth'
      }

      // 2d. Check if URL contains OAuth callback, password recovery, or email confirmation parameters
      const authUrl = authService.parseAuthUrl()
      if (authUrl.isOAuthCallback || authUrl.isRecovery || authUrl.isSignupConfirmation || authUrl.isExpiredOtp) {
        return 'auth'
      }

      // 2e. Check blog article route (/blog/:slug)
      const trimmedPath = pathname.replace(/^\/+|\/+$/g, '')
      if (trimmedPath.startsWith('blog/')) {
        const blogSlug = trimmedPath.slice('blog/'.length)
        if (blogSlug && !blogSlug.includes('/')) {
          return `blog/${blogSlug}`
        }
        return 'not-found'
      }

      // 2f. Check standard top-level pathname routes (e.g. /dashboard, /ats-resume-builder, /blog)
      if (trimmedPath) {
        if (VALID_ROUTES.includes(trimmedPath as ValidRoute) && !trimmedPath.includes('/')) {
          return trimmedPath
        }
        return 'not-found'
      }

      // 2g. Check Cashfree return URL order_id parameter
      const params = new URLSearchParams(window.location.search)
      if (params.has('order_id')) {
        return 'dashboard'
      }

      // 3. Check query param route (?route=...)
      return sanitizeRoute(params.get('route'))
    }
    return 'home'
  })

  const [currentSlug, setCurrentSlug] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      // 1. Subdomain slug
      const hostnameSubdomain = getSubdomainFromHostname(window.location.hostname)
      if (hostnameSubdomain) {
        return hostnameSubdomain
      }

      // 2. Path-based slug
      const pathname = window.location.pathname
      if (pathname.startsWith('/p/')) {
        return pathname.replace(/^\/p\//, '').replace(/\/$/, '')
      }

      // 3. Query param slug
      const params = new URLSearchParams(window.location.search)
      return params.get('slug') || undefined
    }
    return undefined
  })

  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup')
  const [targetRouteAfterAuth, setTargetRouteAfterAuthState] = useState<string | null>(null)

  const setTargetRouteAfterAuth = useCallback((route: string | null) => {
    if (!route) {
      setTargetRouteAfterAuthState(null)
      return
    }
    const safe = sanitizeRoute(route)
    setTargetRouteAfterAuthState(safe === 'home' ? null : safe)
  }, [])

  const setCurrentRoute = useCallback((newRoute: string) => {
    const safeRoute = sanitizeRoute(newRoute)
    setCurrentRouteState(safeRoute)

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const currentPath = window.location.pathname
      // When navigating away from /auth or /auth/callback to an internal route, normalize path to '/'
      const basePath = currentPath === '/auth' || currentPath.startsWith('/auth/') ? '/' : currentPath

      const isCleanSeoRoute =
        safeRoute.startsWith('blog/') ||
        PUBLIC_SEO_ROUTES.includes(safeRoute as (typeof PUBLIC_SEO_ROUTES)[number])

      if (safeRoute === 'home') {
        params.delete('route')
        const newSearch = params.toString() ? `?${params.toString()}` : ''
        window.history.pushState({ route: 'home' }, '', `/${newSearch}`)
      } else if (isCleanSeoRoute) {
        window.history.pushState({ route: safeRoute }, '', `/${safeRoute}`)
      } else if (safeRoute !== 'public-portfolio' && safeRoute !== 'not-found') {
        params.set('route', safeRoute)
        window.history.pushState({ route: safeRoute }, '', `${basePath}?${params.toString()}`)
      }
    }
  }, [])

  // Sync route changes with browser URL & popstate
  useEffect(() => {
    if (typeof window === 'undefined') return

    const handlePopState = () => {
      const hostnameSubdomain = getSubdomainFromHostname(window.location.hostname)
      if (hostnameSubdomain) {
        setCurrentRouteState('public-portfolio')
        setCurrentSlug(hostnameSubdomain)
        return
      }

      const pathname = window.location.pathname
      if (pathname.startsWith('/p/')) {
        setCurrentRouteState('public-portfolio')
        setCurrentSlug(pathname.replace(/^\/p\//, '').replace(/\/$/, ''))
      } else if (
        pathname === '/auth' ||
        pathname.startsWith('/auth/') ||
        authService.parseOAuthCallback().isCallback ||
        authService.parseAuthUrl().isRecovery ||
        authService.parseAuthUrl().isSignupConfirmation ||
        authService.parseAuthUrl().isExpiredOtp
      ) {
        const params = new URLSearchParams(window.location.search)
        const routeParam = params.get('route')
        const authUrl = authService.parseAuthUrl()
        if (
          routeParam &&
          routeParam !== 'auth' &&
          !authUrl.isOAuthCallback &&
          !authUrl.isRecovery &&
          !authUrl.isSignupConfirmation &&
          !authUrl.isExpiredOtp
        ) {
          setCurrentRouteState(sanitizeRoute(routeParam))
        } else {
          setCurrentRouteState('auth')
        }
      } else {
        const trimmed = pathname.replace(/^\/+|\/+$/g, '')
        if (trimmed.startsWith('blog/')) {
          setCurrentRouteState(sanitizeRoute(trimmed))
        } else if (trimmed && VALID_ROUTES.includes(trimmed as ValidRoute)) {
          setCurrentRouteState(trimmed)
        } else if (trimmed) {
          setCurrentRouteState('not-found')
        } else {
          const params = new URLSearchParams(window.location.search)
          setCurrentRouteState(sanitizeRoute(params.get('route')))
        }
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  return (
    <AppContext.Provider
      value={{
        currentRoute,
        setCurrentRoute,
        currentSlug,
        setCurrentSlug,
        isAuthOpen,
        setIsAuthOpen,
        authMode,
        setAuthMode,
        targetRouteAfterAuth,
        setTargetRouteAfterAuth,
      }}
    >
      <AuthProvider>
        {children}
      </AuthProvider>
    </AppContext.Provider>
  )
}
