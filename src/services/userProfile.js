import { getUserPreferences, saveUserPreferences } from './offlineStorage.js'
import { DEFAULT_PROFILE, isProfileComplete } from '../constants/userProfile.js'
import { t } from './i18n.js'

export function getUserProfile() {
  const prefs = getUserPreferences()
  return {
    ...DEFAULT_PROFILE,
    ...(prefs.userProfile || {}),
  }
}

export function saveUserProfile(profile) {
  const next = {
    ...getUserProfile(),
    ...profile,
    completedAt: profile.completedAt ?? new Date().toISOString(),
  }
  saveUserPreferences({ userProfile: next })
  return next
}

export function hasCompletedProfile() {
  return isProfileComplete(getUserProfile())
}

export function formatProfileSummary(profile, language = 'zh') {
  const goal = t(`profile.goal.${profile?.goal || 'learn'}`, language)
  const tags = (profile?.interests || ['history'])
    .slice(0, 3)
    .map((id) => t(`profile.interest.${id}`, language))
    .join(language === 'en' ? ', ' : ' · ')
  return `${goal} · ${tags}`
}

export function clearProfileCompletion() {
  const p = getUserProfile()
  saveUserPreferences({
    userProfile: { ...p, completedAt: null },
  })
}
