import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '../lib/firebase.ts'
import type { Database } from '../types/database.types.ts'
import type { ResumeData } from '../pages/Resume/types.ts'
import { adminService } from './adminService.ts'

export type ResumeRow = Database['public']['Tables']['resumes']['Row']

export const resumeService = {
  /**
   * Fetch authenticated user's private resume record from Firestore.
   */
  async getUserResume(userId: string): Promise<{ data: ResumeRow | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: null }
    }

    try {
      const snap = await getDoc(doc(db, 'resumes', userId))
      if (!snap.exists()) {
        return { data: null, error: null }
      }
      return { data: snap.data() as ResumeRow, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  /**
   * Save or update the student's cloud resume in Firestore.
   */
  async saveUserResume(
    userId: string,
    resumeData: ResumeData,
  ): Promise<{ data: ResumeRow | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: new Error('Firebase is not configured.') }
    }

    try {
      const title = resumeData.title || `${resumeData.personalInfo.fullName || 'Student'} Resume`
      const template = resumeData.template || 'classic-ats'
      const now = new Date().toISOString()

      const resumeRef = doc(db, 'resumes', userId)
      const existingSnap = await getDoc(resumeRef)
      const isUpdate = existingSnap.exists()
      const existing = isUpdate ? (existingSnap.data() as ResumeRow) : null

      const payload: ResumeRow = {
        id: existing?.id || userId,
        user_id: userId,
        title,
        selected_template: template,
        resume_data: resumeData as unknown as ResumeRow['resume_data'],
        created_at: existing?.created_at || now,
        updated_at: now,
      }

      await setDoc(resumeRef, payload, { merge: true })

      adminService
        .recordRealAnalyticsEvent(
          isUpdate ? 'resume_updated' : 'resume_created',
          {
            title,
            selectedTemplate: template,
            ownerEmail: resumeData.personalInfo?.email || 'student@prbuilder.me',
          },
          payload.id,
          'resume',
        )
        .catch(() => {})

      return { data: payload, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },
}
