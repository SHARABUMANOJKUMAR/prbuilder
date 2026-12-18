import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  limit,
  addDoc,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage, isFirebaseConfigured, getBaseAppUrl } from '../lib/firebase.ts'
import type { Database } from '../types/database.types.ts'
import type { PortfolioData } from '../pages/Portfolio/types.ts'
import {
  buildSubdomainUrl,
  validateSubdomainSlug,
  getSubdomainFromHostname,
  getPlatformDomain,
} from '../lib/domainUtils.ts'
import { adminService } from './adminService.ts'

export type PortfolioRow = Database['public']['Tables']['portfolios']['Row']

export interface PublishedPortfolioResult {
  id: string
  userId: string
  slug: string
  title: string | null
  theme: string
  portfolioData: PortfolioData
  publishedAt: string | null
}

export interface PublishResult {
  success: boolean
  publicUrl: string | null
  subdomainUrl: string | null
  error: Error | null
}

export const portfolioService = {
  /**
   * Fetch authenticated user's portfolio record.
   */
  async getUserPortfolio(userId: string): Promise<{ data: PortfolioRow | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: null }
    }

    try {
      const directSnap = await getDoc(doc(db, 'portfolios', userId))
      if (directSnap.exists()) {
        return { data: directSnap.data() as PortfolioRow, error: null }
      }

      const q = query(collection(db, 'portfolios'), where('user_id', '==', userId), limit(1))
      const snaps = await getDocs(q)
      if (!snaps.empty) {
        return { data: snaps.docs[0].data() as PortfolioRow, error: null }
      }

      return { data: null, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  /**
   * Save or update the student's cloud portfolio draft.
   */
  async saveUserPortfolio(
    userId: string,
    portfolioData: PortfolioData,
    slug?: string,
  ): Promise<{ data: PortfolioRow | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: new Error('Firebase is not configured.') }
    }

    try {
      const cleanSlug = (slug || portfolioData.profile.slug || '').trim().toLowerCase()
      const title = portfolioData.profile.title || `${portfolioData.profile.fullName}'s Portfolio`
      const theme = portfolioData.theme || 'midnight'
      const now = new Date().toISOString()

      const existing = await this.getUserPortfolio(userId)
      const docId = existing.data?.id || userId
      const portfolioRef = doc(db, 'portfolios', docId)

      const payload: PortfolioRow = {
        id: docId,
        user_id: userId,
        title,
        theme,
        slug: cleanSlug || existing.data?.slug || null,
        portfolio_data: portfolioData as unknown as PortfolioRow['portfolio_data'],
        publication_status: existing.data?.publication_status || 'draft',
        published_at: existing.data?.published_at || null,
        created_at: existing.data?.created_at || now,
        updated_at: now,
      }

      await setDoc(portfolioRef, payload, { merge: true })
      return { data: payload, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  /**
   * Publish portfolio in Firestore and register subdomain mapping.
   */
  async publishPortfolio(
    portfolioId: string,
    slug: string,
  ): Promise<PublishResult> {
    if (!isFirebaseConfigured()) {
      return {
        success: false,
        publicUrl: null,
        subdomainUrl: null,
        error: new Error('Firebase is not configured. Real public publishing requires backend connection.'),
      }
    }

    const cleanSlug = slug.trim().toLowerCase()
    const validation = validateSubdomainSlug(cleanSlug)
    if (!validation.valid) {
      return {
        success: false,
        publicUrl: null,
        subdomainUrl: null,
        error: new Error(validation.error || 'Invalid slug format.'),
      }
    }

    try {
      const availability = await this.checkSlugAvailability(cleanSlug, portfolioId)
      if (!availability.available) {
        return {
          success: false,
          publicUrl: null,
          subdomainUrl: null,
          error: new Error(availability.error || 'This slug is already in use.'),
        }
      }

      const now = new Date().toISOString()
      const portfolioRef = doc(db, 'portfolios', portfolioId)
      const snap = await getDoc(portfolioRef)
      if (!snap.exists()) {
        throw new Error('Portfolio record not found. Please save your portfolio first.')
      }
      const portfolioRow = snap.data() as PortfolioRow

      await updateDoc(portfolioRef, {
        publication_status: 'published',
        slug: cleanSlug,
        published_at: now,
        updated_at: now,
      })

      const publicUrl = `${getBaseAppUrl()}/p/${cleanSlug}`
      const subdomainUrl = buildSubdomainUrl(cleanSlug)

      try {
        const platformDomain = getPlatformDomain()
        const hostname = `${cleanSlug}.${platformDomain}`
        await setDoc(
          doc(db, 'domains', hostname),
          {
            id: hostname,
            portfolio_id: portfolioId,
            user_id: portfolioRow.user_id,
            hostname,
            verification_status: 'connected',
            connection_status: 'active',
            dns_records: [
              { type: 'CNAME', host: cleanSlug, value: `cname.${platformDomain}`, ttl: 300 },
            ],
            verified_at: now,
            created_at: now,
            updated_at: now,
          },
          { merge: true },
        )
      } catch (domainSyncErr) {
        console.warn('Subdomain entry sync note:', domainSyncErr)
      }

      await addDoc(collection(db, 'publication_events'), {
        user_id: portfolioRow.user_id,
        portfolio_id: portfolioId,
        event_type: 'published',
        metadata: { slug: cleanSlug, subdomainUrl, publicUrl },
        created_at: now,
      }).catch(() => {})

      adminService
        .recordRealAnalyticsEvent(
          'portfolio_published',
          { slug: cleanSlug, subdomainUrl, publicUrl },
          portfolioId,
          'portfolio',
        )
        .catch(() => {})

      return { success: true, publicUrl, subdomainUrl, error: null }
    } catch (err) {
      return { success: false, publicUrl: null, subdomainUrl: null, error: err as Error }
    }
  },

  /**
   * Unpublish portfolio to revoke anonymous public access.
   */
  async unpublishPortfolio(portfolioId: string): Promise<{ success: boolean; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { success: false, error: new Error('Firebase is not configured.') }
    }

    try {
      const now = new Date().toISOString()
      const portfolioRef = doc(db, 'portfolios', portfolioId)
      const snap = await getDoc(portfolioRef)
      const existingPort = snap.exists() ? (snap.data() as PortfolioRow) : null

      await updateDoc(portfolioRef, {
        publication_status: 'draft',
        updated_at: now,
      })

      if (existingPort?.slug) {
        const hostname = `${existingPort.slug}.${getPlatformDomain()}`
        await updateDoc(doc(db, 'domains', hostname), {
          connection_status: 'disconnected',
          updated_at: now,
        }).catch(() => {})
      }

      if (existingPort?.user_id) {
        await addDoc(collection(db, 'publication_events'), {
          user_id: existingPort.user_id,
          portfolio_id: portfolioId,
          event_type: 'unpublished',
          metadata: {},
          created_at: now,
        }).catch(() => {})
      }

      adminService
        .recordRealAnalyticsEvent('portfolio_unpublished', {}, portfolioId, 'portfolio')
        .catch(() => {})

      return { success: true, error: null }
    } catch (err) {
      return { success: false, error: err as Error }
    }
  },

  /**
   * Fetch published portfolio for public viewing via slug.
   */
  async getPublishedPortfolio(slug: string): Promise<{ data: PublishedPortfolioResult | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: new Error('Firebase is not configured.') }
    }

    const cleanSlug = slug.trim().toLowerCase()

    try {
      const q = query(
        collection(db, 'portfolios'),
        where('slug', '==', cleanSlug),
        where('publication_status', '==', 'published'),
        limit(1),
      )
      const snaps = await getDocs(q)
      if (snaps.empty) {
        return { data: null, error: null }
      }

      const data = snaps.docs[0].data() as PortfolioRow
      return {
        data: {
          id: data.id,
          userId: data.user_id,
          slug: data.slug || cleanSlug,
          title: data.title,
          theme: data.theme,
          portfolioData: data.portfolio_data as unknown as PortfolioData,
          publishedAt: data.published_at,
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  /**
   * Fetch published portfolio by requested full hostname (subdomain or custom domain).
   */
  async getPublishedPortfolioByHostname(hostname: string): Promise<{ data: PublishedPortfolioResult | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: new Error('Firebase is not configured.') }
    }

    const cleanHost = hostname.toLowerCase().trim().replace(/:\d+$/, '')

    try {
      const parsedSlug = getSubdomainFromHostname(cleanHost)
      if (parsedSlug) {
        return await this.getPublishedPortfolio(parsedSlug)
      }

      const domainSnap = await getDoc(doc(db, 'domains', cleanHost))
      if (domainSnap.exists()) {
        const domainRec = domainSnap.data() as { portfolio_id?: string; connection_status?: string }
        if (domainRec.connection_status === 'active' && domainRec.portfolio_id) {
          const portSnap = await getDoc(doc(db, 'portfolios', domainRec.portfolio_id))
          if (portSnap.exists()) {
            const portRec = portSnap.data() as PortfolioRow
            if (portRec.publication_status === 'published') {
              return {
                data: {
                  id: portRec.id,
                  userId: portRec.user_id,
                  slug: portRec.slug || '',
                  title: portRec.title,
                  theme: portRec.theme,
                  portfolioData: portRec.portfolio_data as unknown as PortfolioData,
                  publishedAt: portRec.published_at,
                },
                error: null,
              }
            }
          }
        }
      }

      return { data: null, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  /**
   * Check if a slug is available for public claim with format validation.
   */
  async checkSlugAvailability(
    slug: string,
    currentPortfolioId?: string,
  ): Promise<{ available: boolean; error?: string }> {
    const cleanSlug = slug.trim().toLowerCase()
    const validation = validateSubdomainSlug(cleanSlug)

    if (!validation.valid) {
      return { available: false, error: validation.error }
    }

    if (!isFirebaseConfigured()) {
      return { available: true }
    }

    try {
      const q = query(
        collection(db, 'portfolios'),
        where('slug', '==', cleanSlug),
        where('publication_status', '==', 'published'),
      )
      const snaps = await getDocs(q)
      const conflict = snaps.docs.some((d) => d.id !== currentPortfolioId && d.data().id !== currentPortfolioId)

      if (conflict) {
        return { available: false, error: 'This slug is already in use by another published portfolio.' }
      }

      return { available: true }
    } catch {
      return { available: false, error: 'Unable to check availability at this moment.' }
    }
  },

  /**
   * Deprecated backward-compatible slug availability check.
   */
  async isSlugAvailable(slug: string, currentPortfolioId?: string): Promise<boolean> {
    const res = await this.checkSlugAvailability(slug, currentPortfolioId)
    return res.available
  },

  /**
   * Upload portfolio project image to Firebase Storage
   */
  async uploadProjectImage(userId: string, file: File): Promise<{ path: string | null; publicUrl: string | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { path: null, publicUrl: null, error: new Error('Firebase is not configured.') }
    }

    if (file.size > 8 * 1024 * 1024) {
      return { path: null, publicUrl: null, error: new Error('Project image must be under 8MB.') }
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
    if (!allowedTypes.includes(file.type)) {
      return { path: null, publicUrl: null, error: new Error('Invalid image file format.') }
    }

    try {
      const fileExt = file.name.split('.').pop() || 'png'
      const filePath = `project-images/${userId}/project-${Date.now()}.${fileExt}`
      const storageRef = ref(storage, filePath)

      await uploadBytes(storageRef, file, { contentType: file.type })
      const publicUrl = await getDownloadURL(storageRef)

      return { path: filePath, publicUrl, error: null }
    } catch (err) {
      return { path: null, publicUrl: null, error: err as Error }
    }
  },
}
