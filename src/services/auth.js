import { getUserPreferences, saveUserPreferences } from './offlineStorage.js'

const API_BASE = import.meta.env.VITE_API_BASE || ''

function apiUrl(path) {
  return `${API_BASE}${path}`
}

/** @typedef {'wechat' | 'qq' | 'guest'} AuthProvider */

export function syncSessionToLocal(user) {
  if (!user) return null
  const session = {
    provider: user.provider,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl || null,
    userId: user.id,
    loggedInAt: new Date().toISOString(),
  }
  saveUserPreferences({ auth: session })
  return session
}

export function getAuthSession() {
  const auth = getUserPreferences()?.auth
  if (!auth?.provider) return null
  return auth
}

export function hasAuthSession() {
  return !!getAuthSession()?.provider
}

export function clearLocalAuth() {
  const prefs = getUserPreferences()
  const { auth: _a, ...rest } = prefs
  saveUserPreferences({ ...rest, auth: null })
}

export async function fetchAuthConfig() {
  try {
    const res = await fetch(apiUrl('/api/auth/config'), { credentials: 'include' })
    if (!res.ok) return { wechat: false, qq: false, guest: true }
    return res.json()
  } catch {
    return { wechat: false, qq: false, guest: true }
  }
}

export async function refreshAuthFromServer() {
  try {
    const res = await fetch(apiUrl('/api/auth/session'), { credentials: 'include' })
    if (!res.ok) return null
    const data = await res.json()
    if (data?.user) return syncSessionToLocal(data.user)
    clearLocalAuth()
    return null
  } catch {
    return getAuthSession()
  }
}

export function startOAuthLogin(provider) {
  window.location.href = apiUrl(`/api/auth/${provider}/authorize`)
}

export async function loginAsGuest(language = 'zh') {
  const res = await fetch(apiUrl('/api/auth/guest'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  })
  if (!res.ok) throw new Error('GUEST_LOGIN_FAILED')
  const data = await res.json()
  const user = data.user
  if (user?.provider === 'guest') {
    user.displayName = language === 'en' ? 'Guest' : '游客'
  }
  return syncSessionToLocal(user)
}

export async function logoutFromServer() {
  try {
    await fetch(apiUrl('/api/auth/logout'), { method: 'POST', credentials: 'include' })
  } catch {
    /* ignore */
  }
  clearLocalAuth()
}

export async function deleteAccountOnServer() {
  try {
    await fetch(apiUrl('/api/auth/delete-account'), {
      method: 'POST',
      credentials: 'include',
    })
  } catch {
    /* ignore */
  }
  clearLocalAuth()
}

export function providerLabel(provider, language = 'zh') {
  const map = {
    zh: { wechat: '微信', qq: 'QQ', guest: '游客' },
    en: { wechat: 'WeChat', qq: 'QQ', guest: 'Guest' },
  }
  return map[language]?.[provider] || provider
}

export function parseAuthCallbackSearch(search) {
  const params = new URLSearchParams(search)
  if (params.get('auth') === 'success') return { type: 'success' }
  const err = params.get('auth_error')
  if (err) return { type: 'error', code: err }
  return null
}

export function stripAuthParamsFromUrl() {
  const url = new URL(window.location.href)
  url.searchParams.delete('auth')
  url.searchParams.delete('auth_error')
  const qs = url.searchParams.toString()
  const next = `${url.pathname}${qs ? `?${qs}` : ''}${url.hash}`
  window.history.replaceState({}, '', next)
}
