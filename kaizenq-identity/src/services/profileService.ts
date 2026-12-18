import { doc, getDoc, setDoc } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage, isFirebaseConfigured } from '../lib/firebase.ts'
import type { AppUser } from './authService.ts'
import type { ProfileRow, ProfileInsert, ProfileUpdate } from '../types/database.types.ts'

export type Profile = ProfileRow
export type { ProfileInsert, ProfileUpdate }

export const profileService = {
  /**
   * Fetch current authenticated user's profile.
   */
  async getProfile(userId: string): Promise<{ data: Profile | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: null }
    }

    try {
      const snap = await getDoc(doc(db, 'profiles', userId))
      if (!snap.exists()) {
        return { data: null, error: null }
      }
      return { data: snap.data() as Profile, error: null }
    } catch (err) {
      return { data: null, error: err as Error }
    }
  },

  /**
   * Update student profile fields.
   */
  async updateProfile(userId: string, updates: ProfileUpdate): Promise<{ data: Profile | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: new Error('Firebase is not configured.') }
    }

    try {
      const now = new Date().toISOString()
      const cleanPayload: ProfileUpdate = {
        ...updates,
        updated_at: now,
      }
      if (cleanPayload.display_name === null) cleanPayload.display_name = ''
      if (cleanPayload.headline === null) cleanPayload.headline = ''
      if (cleanPayload.location === null) cleanPayload.location = ''
      if (cleanPayload.bio === null) cleanPayload.bio = ''

      const profileRef = doc(db, 'profiles', userId)
      const existingSnap = await getDoc(profileRef)

      if (existingSnap.exists()) {
        const merged: Profile = {
          ...(existingSnap.data() as Profile),
          ...cleanPayload,
          id: userId,
          updated_at: now,
        }
        await setDoc(profileRef, merged, { merge: true })
        return { data: merged, error: null }
      }

      const newProfile: Profile = {
        id: userId,
        display_name: cleanPayload.display_name || 'Student Builder',
        headline: cleanPayload.headline || 'Software Engineering Student',
        location: cleanPayload.location || '',
        bio: cleanPayload.bio || '',
        avatar_path: cleanPayload.avatar_path ?? null,
        onboarding_completed: cleanPayload.onboarding_completed ?? false,
        is_admin: cleanPayload.is_admin ?? false,
        created_at: now,
        updated_at: now,
      }

      await setDoc(profileRef, newProfile)
      return { data: newProfile, error: null }
    } catch (err) {
      console.error('profileService.updateProfile failed:', err)
      return { data: null, error: err as Error }
    }
  },

  /**
   * Upload an avatar to Firebase Storage with folder ownership check (avatars/userId/avatar.ext)
   */
  async uploadAvatar(userId: string, file: File): Promise<{ path: string | null; publicUrl: string | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { path: null, publicUrl: null, error: new Error('Firebase is not configured.') }
    }

    if (file.size > 5 * 1024 * 1024) {
      return { path: null, publicUrl: null, error: new Error('Avatar image must be under 5MB.') }
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      return { path: null, publicUrl: null, error: new Error('Invalid file type. Allowed: JPEG, PNG, WebP, GIF.') }
    }

    try {
      const fileExt = file.name.split('.').pop() || 'png'
      const filePath = `avatars/${userId}/avatar-${Date.now()}.${fileExt}`
      const storageRef = ref(storage, filePath)

      await uploadBytes(storageRef, file, { contentType: file.type })
      const publicUrl = await getDownloadURL(storageRef)

      await this.updateProfile(userId, { avatar_path: publicUrl })

      return { path: filePath, publicUrl, error: null }
    } catch (err) {
      return { path: null, publicUrl: null, error: err as Error }
    }
  },

  /**
   * Safely synchronizes or provisions the user profile after authentication (Google OAuth or email).
   */
  async syncProfileWithAuthUser(user: AppUser): Promise<{ data: Profile | null; error: Error | null }> {
    if (!isFirebaseConfigured()) {
      return { data: null, error: null }
    }

    try {
      const profileRef = doc(db, 'profiles', user.id)
      const existingSnap = await getDoc(profileRef)

      const meta = user.user_metadata || {}
      const metaName = String(
        meta.full_name || meta.name || user.displayName || user.email?.split('@')[0] || '',
      ).trim()
      const metaAvatar = (meta.avatar_url || meta.picture || user.photoURL || null) as string | null
      const now = new Date().toISOString()

      if (existingSnap.exists()) {
        const existing = existingSnap.data() as Profile
        const updates: Partial<Profile> = {}
        let hasUpdates = false

        if (!existing.display_name && metaName) {
          updates.display_name = metaName
          hasUpdates = true
        }

        if (!existing.avatar_path && metaAvatar) {
          updates.avatar_path = metaAvatar
          hasUpdates = true
        }

        if (hasUpdates) {
          const updated: Profile = {
            ...existing,
            ...updates,
            updated_at: now,
          }
          await setDoc(profileRef, updated, { merge: true })
          return { data: updated, error: null }
        }

        return { data: existing, error: null }
      }

      const newProfile: Profile = {
        id: user.id,
        display_name: metaName || 'Student Builder',
        headline: String(meta.headline || 'Software Engineering Student'),
        location: '',
        bio: '',
        avatar_path: metaAvatar,
        onboarding_completed: false,
        is_admin: false,
        created_at: now,
        updated_at: now,
      }

      await setDoc(profileRef, newProfile)
      return { data: newProfile, error: null }
    } catch (err) {
      console.error('profileService.syncProfileWithAuthUser failed:', err)
      return { data: null, error: err as Error }
    }
  },
}
