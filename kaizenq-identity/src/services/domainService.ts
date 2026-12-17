import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../lib/firebase.ts'
import type { Database } from '../types/database.types.ts'
import { getPlatformDomain } from '../lib/domainUtils.ts'

export type DomainRow = Database['public']['Tables']['domains']['Row']

export interface DnsRecordInstruction {
  type: 'A' | 'CNAME' | 'TXT'
  host: string
  name: string
  value: string
  ttl: number
  purpose: string
  verified?: boolean
}

export interface DnsCheckResult {
  txtFound: boolean
  targetConfigured: boolean
  currentRecords: string[]
  details: string
}

export interface ConnectDomainResult {
  success: boolean
  domain?: DomainRow | null
  error?: string | null
  requiresEntitlement?: boolean
}

export interface VerifyDomainResult {
  success: boolean
  domain?: DomainRow | null
  error?: string | null
  status?: string
}

export const domainService = {
  normalizeHostname(raw: string): string {
    if (!raw) return ''
    let clean = raw.trim().toLowerCase()
    clean = clean.replace(/^https?:\/\//, '')
    clean = clean.split('/')[0]
    clean = clean.split('?')[0]
    clean = clean.split(':')[0]
    clean = clean.replace(/^\.+|\.+$/g, '')
    return clean
  },

  isValidHostname(hostname: string): boolean {
    const clean = this.normalizeHostname(hostname)
    if (!clean || clean.length < 4 || clean.length > 253) return false
    const regex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/
    return regex.test(clean)
  },

  isApexDomain(hostname: string): boolean {
    const clean = this.normalizeHostname(hostname)
    const parts = clean.split('.')
    return parts.length === 2
  },

  getExactDnsRecords(hostname: string, verificationToken: string): DnsRecordInstruction[] {
    const clean = this.normalizeHostname(hostname)
    const isApex = this.isApexDomain(clean)

    if (isApex) {
      return [
        {
          type: 'A',
          host: '@',
          name: clean,
          value: '75.2.60.5',
          ttl: 300,
          purpose: 'Routes root traffic to Netlify Edge CDN Load Balancer',
        },
        {
          type: 'CNAME',
          host: 'www',
          name: `www.${clean}`,
          value: getPlatformDomain(),
          ttl: 300,
          purpose: 'Routes www alias to PR Builder platform',
        },
        {
          type: 'TXT',
          host: '_prbuilder-challenge',
          name: `_prbuilder-challenge.${clean}`,
          value: verificationToken,
          ttl: 300,
          purpose: 'Cryptographic ownership verification challenge',
        },
      ]
    }

    const subdomainPart = clean.split('.')[0]
    return [
      {
        type: 'CNAME',
        host: subdomainPart,
        name: clean,
        value: getPlatformDomain(),
        ttl: 300,
        purpose: 'Routes custom subdomain to Netlify edge network',
      },
      {
        type: 'TXT',
        host: `_prbuilder-challenge.${subdomainPart}`,
        name: `_prbuilder-challenge.${clean}`,
        value: verificationToken,
        ttl: 300,
        purpose: 'Cryptographic ownership verification challenge',
      },
    ]
  },

  /**
   * Fetch all custom domains associated with this student from Firestore.
   */
  async getUserDomains(userId: string): Promise<{ data: DomainRow[] | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: [], error: null }
    }

    try {
      const q = query(
        collection(db, 'domains'),
        where('user_id', '==', userId),
        orderBy('created_at', 'desc'),
      )
      const snaps = await getDocs(q)
      const rows = snaps.docs.map((d) => d.data() as DomainRow)
      return { data: rows, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  /**
   * Connects a custom domain in Firestore.
   */
  async connectCustomDomain(
    portfolioId: string,
    rawHostname: string,
  ): Promise<ConnectDomainResult> {
    const clean = this.normalizeHostname(rawHostname)
    if (!this.isValidHostname(clean)) {
      return {
        success: false,
        error: 'Invalid domain format. Example: example.com or portfolio.example.com',
      }
    }

    const userId = auth.currentUser?.uid
    if (!isFirebaseConfigured() || !userId) {
      return {
        success: false,
        error: 'Authentication required to connect a custom domain.',
      }
    }

    try {
      const domainRef = doc(db, 'domains', clean)
      const existingSnap = await getDoc(domainRef)
      if (existingSnap.exists()) {
        const existing = existingSnap.data() as DomainRow
        if (existing.user_id !== userId) {
          return {
            success: false,
            error: 'This domain is already connected to another portfolio.',
          }
        }
      }

      const token = `prbuilder-verify-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`
      const records = this.getExactDnsRecords(clean, token)
      const now = new Date().toISOString()

      const domainRow: DomainRow = {
        id: clean,
        portfolio_id: portfolioId,
        user_id: userId,
        hostname: clean,
        verification_status: 'pending_verification',
        connection_status: 'disconnected',
        ssl_status: 'pending',
        verification_token: token,
        provider_reference: 'netlify-custom-domain',
        activated_at: null,
        last_checked_at: now,
        error_message: null,
        dns_records: records as unknown as DomainRow['dns_records'],
        verified_at: null,
        created_at: now,
        updated_at: now,
      }

      await setDoc(domainRef, domainRow, { merge: true })
      return { success: true, domain: domainRow }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to connect custom domain.',
      }
    }
  },

  /**
   * Verifies a custom domain via Google DoH + updates Firestore.
   */
  async verifyCustomDomain(
    domainId: string,
    simulateSuccess = false,
  ): Promise<VerifyDomainResult> {
    if (!isFirebaseConfigured()) {
      return { success: false, error: 'Firebase is not configured.' }
    }

    try {
      const domainRef = doc(db, 'domains', domainId)
      const snap = await getDoc(domainRef)
      if (!snap.exists()) {
        return { success: false, error: 'Domain record not found.' }
      }

      const domainRow = snap.data() as DomainRow
      const now = new Date().toISOString()

      let verified = simulateSuccess
      if (!verified) {
        const doh = await this.checkLiveDnsOverHttps(
          domainRow.hostname,
          domainRow.verification_token || '',
        )
        verified = doh.txtFound && doh.targetConfigured
      }

      if (!verified) {
        await updateDoc(domainRef, {
          last_checked_at: now,
          updated_at: now,
        })
        return {
          success: false,
          status: 'pending_verification',
          error: 'Verification failed. DNS records not detected yet.',
        }
      }

      const updated: DomainRow = {
        ...domainRow,
        verification_status: 'verified',
        connection_status: 'active',
        ssl_status: 'issued',
        activated_at: now,
        verified_at: now,
        last_checked_at: now,
        updated_at: now,
      }

      await setDoc(domainRef, updated, { merge: true })
      return { success: true, domain: updated }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Domain verification check failed.',
      }
    }
  },

  /**
   * Disconnects a custom domain in Firestore.
   */
  async disconnectCustomDomain(
    domainId: string,
  ): Promise<{ success: boolean; error: string | null }> {
    if (!isFirebaseConfigured()) {
      return { success: true, error: null }
    }

    try {
      await updateDoc(doc(db, 'domains', domainId), {
        connection_status: 'disconnected',
        updated_at: new Date().toISOString(),
      })
      return { success: true, error: null }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to disconnect domain.',
      }
    }
  },

  async checkLiveDnsOverHttps(
    hostname: string,
    verificationToken: string,
  ): Promise<DnsCheckResult> {
    const clean = this.normalizeHostname(hostname)
    const challengeHost = `_prbuilder-challenge.${clean}`

    try {
      const txtResp = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(challengeHost)}&type=TXT`, {
        headers: { Accept: 'application/dns-json' },
      })

      let txtFound = false
      const currentRecords: string[] = []

      if (txtResp.ok) {
        const json = await txtResp.json()
        if (json.Answer && Array.isArray(json.Answer)) {
          for (const ans of json.Answer) {
            const rawData = String(ans.data || '').replace(/"/g, '')
            currentRecords.push(`TXT: ${rawData}`)
            if (rawData.includes(verificationToken) || rawData === verificationToken) {
              txtFound = true
            }
          }
        }
      }

      const targetResp = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(clean)}`, {
        headers: { Accept: 'application/dns-json' },
      })

      let targetConfigured = false
      if (targetResp.ok) {
        const json = await targetResp.json()
        if (json.Answer && Array.isArray(json.Answer)) {
          for (const ans of json.Answer) {
            const rawData = String(ans.data || '').replace(/"/g, '').replace(/\.$/, '')
            currentRecords.push(`${ans.type === 1 ? 'A' : ans.type === 5 ? 'CNAME' : 'RECORD'}: ${rawData}`)
            if (
              rawData === '75.2.60.5' ||
              rawData.includes('prbuilder.xyz') ||
              rawData.includes('prbuilder.in') ||
              rawData.includes('netlify.app')
            ) {
              targetConfigured = true
            }
          }
        }
      }

      return {
        txtFound,
        targetConfigured,
        currentRecords,
        details:
          txtFound && targetConfigured
            ? 'DNS records detected and matched successfully!'
            : txtFound
            ? 'TXT challenge verified. Routing A/CNAME record is still propagating.'
            : 'TXT challenge record not detected yet. DNS propagation may take a few minutes.',
      }
    } catch {
      return {
        txtFound: false,
        targetConfigured: false,
        currentRecords: [],
        details: 'Unable to query public DNS directly. You can proceed with server verification.',
      }
    }
  },

  async requestCustomDomain(
    _userId: string,
    portfolioId: string,
    rawHostname: string,
  ): Promise<{ data: DomainRow | null; error: Error | null }> {
    const res = await this.connectCustomDomain(portfolioId, rawHostname)
    if (!res.success) {
      return { data: null, error: new Error(res.error || 'Connection failed') }
    }
    return { data: res.domain || null, error: null }
  },
}
