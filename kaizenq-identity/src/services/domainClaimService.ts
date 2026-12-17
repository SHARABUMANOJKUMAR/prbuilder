import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from '../lib/firebase.ts'
import type { Database } from '../types/database.types.ts'

export type DomainClaimRow = Database['public']['Tables']['domain_claims']['Row']
export type DomainClaimStatus =
  | 'pending'
  | 'approved'
  | 'registered'
  | 'dns_pending'
  | 'active'
  | 'rejected'
  | 'claimed'

export interface AdminDomainClaimItem {
  id: string
  user_id: string
  student_name: string
  student_email: string
  portfolio_id: string | null
  portfolio_status: string
  portfolio_slug: string | null
  requested_domain: string
  status: DomainClaimStatus
  rejection_reason: string | null
  admin_notes: string | null
  claim_instructions?: string | null
  dns_instructions?: string | null
  approved_at: string | null
  registered_at?: string | null
  claimed_at: string | null
  dns_verification_status: string
  ssl_status?: string
  category?: 'runner' | 'winner' | null
  event_reference?: string | null
  created_at: string
  updated_at: string
}

export interface DomainClaimResult {
  success: boolean
  claimId?: string
  status?: string
  requestedDomain?: string
  category?: string
  message?: string
  error?: string
}

export interface SponsorshipEligibilityResult {
  is_eligible: boolean
  student_name?: string
  email?: string
  category?: 'runner' | 'winner'
  event_reference?: string | null
  claim_status?: DomainClaimStatus | 'eligible' | 'not_eligible'
  claim_id?: string
  requested_domain?: string
  dns_verification_status?: string
  ssl_status?: string
  claim_instructions?: string | null
  dns_instructions?: string | null
  rejection_reason?: string | null
  reason?: string
}

export interface SponsorshipMetrics {
  total_allocation: number
  eligible_count: number
  pending_count: number
  approved_count: number
  registered_count: number
  dns_pending_count: number
  active_count: number
  rejected_count: number
  reserved_count: number
  remaining_quota: number
}

export interface AdminEligibilityItem {
  id: string
  student_name: string
  email: string
  category: 'runner' | 'winner'
  event_reference: string | null
  is_revoked: boolean
  claim_status: string | null
  claimed_domain: string | null
  created_at: string
  updated_at: string
}

export const domainClaimService = {
  async checkEligibility(): Promise<{ data: SponsorshipEligibilityResult | null; error: Error | null }> {
    const user = auth.currentUser
    if (!isFirebaseConfigured() || !user?.email) {
      return {
        data: {
          is_eligible: false,
          claim_status: 'not_eligible',
          reason: 'Sign in with an eligible student email to check sponsorship status.',
        },
        error: null,
      }
    }

    try {
      const email = user.email.toLowerCase().trim()
      const eligSnap = await getDoc(doc(db, 'domain_sponsorship_eligibilities', email))
      if (!eligSnap.exists()) {
        return {
          data: {
            is_eligible: false,
            email,
            claim_status: 'not_eligible',
            reason: 'Email not found in Fusion 2K26 Winner/Runner directory.',
          },
          error: null,
        }
      }

      const elig = eligSnap.data() as AdminEligibilityItem
      if (elig.is_revoked) {
        return {
          data: {
            is_eligible: false,
            email,
            claim_status: 'not_eligible',
            reason: 'Sponsorship eligibility has been revoked.',
          },
          error: null,
        }
      }

      const claimRes = await this.getMyClaim()
      return {
        data: {
          is_eligible: true,
          student_name: elig.student_name,
          email,
          category: elig.category,
          event_reference: elig.event_reference,
          claim_status: (claimRes.data?.status as DomainClaimStatus) || 'eligible',
          claim_id: claimRes.data?.id,
          requested_domain: claimRes.data?.requested_domain,
          dns_verification_status: claimRes.data?.dns_verification_status,
          rejection_reason: claimRes.data?.rejection_reason,
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  async getMyClaim(): Promise<{ data: DomainClaimRow | null; error: Error | null }> {
    const userId = auth.currentUser?.uid
    if (!isFirebaseConfigured() || !userId) {
      return { data: null, error: null }
    }

    try {
      const q = query(
        collection(db, 'domain_claims'),
        where('user_id', '==', userId),
        orderBy('created_at', 'desc'),
        limit(1),
      )
      const snaps = await getDocs(q)
      if (snaps.empty) return { data: null, error: null }
      return { data: snaps.docs[0].data() as DomainClaimRow, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  async requestXyzDomain(requestedDomain: string): Promise<DomainClaimResult> {
    const user = auth.currentUser
    if (!isFirebaseConfigured() || !user) {
      return { success: false, error: 'Authentication required to submit domain claim.' }
    }

    try {
      const cleanDomain = requestedDomain.trim().toLowerCase()
      const claimId = `claim-${user.uid}`
      const now = new Date().toISOString()

      const claim: AdminDomainClaimItem = {
        id: claimId,
        user_id: user.uid,
        student_name: user.displayName || user.email?.split('@')[0] || 'Student Builder',
        student_email: user.email || '',
        portfolio_id: user.uid,
        portfolio_status: 'published',
        portfolio_slug: null,
        requested_domain: cleanDomain,
        status: 'pending',
        rejection_reason: null,
        admin_notes: null,
        approved_at: null,
        claimed_at: null,
        dns_verification_status: 'pending',
        created_at: now,
        updated_at: now,
      }

      await setDoc(doc(db, 'domain_claims', claimId), claim)

      return {
        success: true,
        claimId,
        requestedDomain: cleanDomain,
        status: 'pending',
        message: 'Domain claim submitted for admin approval.',
      }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to request domain claim',
      }
    }
  },

  async submitDnsVerification(claimId: string): Promise<DomainClaimResult> {
    if (!isFirebaseConfigured()) {
      return { success: true, status: 'dns_pending', message: 'Local sandbox DNS verification initiated.' }
    }

    try {
      await updateDoc(doc(db, 'domain_claims', claimId), {
        status: 'dns_pending',
        dns_verification_status: 'pending',
        updated_at: new Date().toISOString(),
      })
      return {
        success: true,
        status: 'dns_pending',
        message: 'DNS verification submitted.',
      }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to initiate DNS verification',
      }
    }
  },

  async getMetrics(): Promise<{ data: SponsorshipMetrics | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return {
        data: {
          total_allocation: 300,
          eligible_count: 0,
          pending_count: 0,
          approved_count: 0,
          registered_count: 0,
          dns_pending_count: 0,
          active_count: 0,
          rejected_count: 0,
          reserved_count: 0,
          remaining_quota: 300,
        },
        error: null,
      }
    }

    try {
      const [claimsSnap, eligSnap] = await Promise.all([
        getDocs(collection(db, 'domain_claims')),
        getDocs(collection(db, 'domain_sponsorship_eligibilities')),
      ])

      const claims = claimsSnap.docs.map((d) => d.data() as AdminDomainClaimItem)
      const countStatus = (s: DomainClaimStatus) => claims.filter((c) => c.status === s).length
      const pending_count = countStatus('pending')
      const approved_count = countStatus('approved')
      const registered_count = countStatus('registered')
      const dns_pending_count = countStatus('dns_pending')
      const active_count = countStatus('active') + countStatus('claimed')
      const rejected_count = countStatus('rejected')
      const reserved_count = pending_count + approved_count + registered_count + dns_pending_count + active_count

      return {
        data: {
          total_allocation: 300,
          eligible_count: eligSnap.size,
          pending_count,
          approved_count,
          registered_count,
          dns_pending_count,
          active_count,
          rejected_count,
          reserved_count,
          remaining_quota: Math.max(0, 300 - reserved_count),
        },
        error: null,
      }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  async getAdminClaims(
    statusFilter: string = 'all',
  ): Promise<{ data: AdminDomainClaimItem[]; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: [], error: null }
    }

    try {
      const q = query(collection(db, 'domain_claims'), orderBy('created_at', 'desc'))
      const snaps = await getDocs(q)
      let items = snaps.docs.map((d) => d.data() as AdminDomainClaimItem)
      if (statusFilter && statusFilter !== 'all') {
        items = items.filter((item) => item.status === statusFilter)
      }
      return { data: items, error: null }
    } catch (err) {
      return { data: [], error: err as Error }
    }
  },

  async reviewClaim(
    claimId: string,
    action: 'approve' | 'confirm_registered' | 'mark_dns_pending' | 'mark_active' | 'reject',
    notes?: string,
  ): Promise<DomainClaimResult> {
    if (!isFirebaseConfigured()) {
      return { success: false, error: 'Database connection required.' }
    }

    const statusMap: Record<typeof action, DomainClaimStatus> = {
      approve: 'approved',
      confirm_registered: 'registered',
      mark_dns_pending: 'dns_pending',
      mark_active: 'active',
      reject: 'rejected',
    }

    const nextStatus = statusMap[action]
    const now = new Date().toISOString()

    try {
      await updateDoc(doc(db, 'domain_claims', claimId), {
        status: nextStatus,
        admin_notes: notes || null,
        rejection_reason: action === 'reject' ? notes || 'Rejected by admin' : null,
        approved_at: action === 'approve' ? now : undefined,
        registered_at: action === 'confirm_registered' ? now : undefined,
        dns_verification_status: action === 'mark_active' ? 'verified' : undefined,
        updated_at: now,
      })

      return {
        success: true,
        claimId,
        status: nextStatus,
      }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Review action failed',
      }
    }
  },

  async getEligibilityDirectory(
    search?: string,
    categoryFilter?: string,
  ): Promise<{ data: AdminEligibilityItem[]; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: [], error: null }
    }

    try {
      const snaps = await getDocs(collection(db, 'domain_sponsorship_eligibilities'))
      let items = snaps.docs.map((d) => d.data() as AdminEligibilityItem)
      if (categoryFilter && categoryFilter !== 'all') {
        items = items.filter((item) => item.category === categoryFilter)
      }
      if (search?.trim()) {
        const s = search.trim().toLowerCase()
        items = items.filter(
          (item) =>
            item.student_name.toLowerCase().includes(s) ||
            item.email.toLowerCase().includes(s),
        )
      }
      return { data: items, error: null }
    } catch (err) {
      return { data: [], error: err as Error }
    }
  },

  async addEligibility(
    name: string,
    email: string,
    category: 'runner' | 'winner',
    event?: string,
  ): Promise<{ success: boolean; error?: string }> {
    if (!isFirebaseConfigured()) {
      return { success: false, error: 'Database connection required.' }
    }

    try {
      const cleanEmail = email.trim().toLowerCase()
      const now = new Date().toISOString()
      const item: AdminEligibilityItem = {
        id: cleanEmail,
        student_name: name.trim(),
        email: cleanEmail,
        category,
        event_reference: event?.trim() || null,
        is_revoked: false,
        claim_status: null,
        claimed_domain: null,
        created_at: now,
        updated_at: now,
      }
      await setDoc(doc(db, 'domain_sponsorship_eligibilities', cleanEmail), item, { merge: true })
      return { success: true }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to add student eligibility',
      }
    }
  },

  async importEligibilityCsv(
    records: Array<{ name: string; email: string; category: string; event?: string }>,
  ): Promise<{ success: boolean; imported: number; skipped: number; error?: string }> {
    if (!isFirebaseConfigured()) {
      return { success: false, imported: 0, skipped: 0, error: 'Database connection required.' }
    }

    let imported = 0
    let skipped = 0

    try {
      for (const rec of records) {
        if (!rec.email || !rec.name) {
          skipped += 1
          continue
        }
        const category = rec.category?.toLowerCase() === 'winner' ? 'winner' : 'runner'
        const res = await this.addEligibility(rec.name, rec.email, category, rec.event)
        if (res.success) imported += 1
        else skipped += 1
      }
      return { success: true, imported, skipped }
    } catch (err) {
      return {
        success: false,
        imported,
        skipped,
        error: err instanceof Error ? err.message : 'CSV import failed',
      }
    }
  },

  async revokeEligibility(eligibilityId: string): Promise<{ success: boolean; error?: string }> {
    if (!isFirebaseConfigured()) {
      return { success: false, error: 'Database connection required.' }
    }

    try {
      await updateDoc(doc(db, 'domain_sponsorship_eligibilities', eligibilityId), {
        is_revoked: true,
        updated_at: new Date().toISOString(),
      })
      return { success: true }
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to revoke eligibility',
      }
    }
  },

  async notifyStudentByEmail(
    _email: string,
    _studentName: string,
    _domain: string,
    _action: 'approved' | 'rejected' | 'registered' | 'active',
  ): Promise<{ sent: boolean }> {
    return { sent: true }
  },
}
