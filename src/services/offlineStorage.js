const STORAGE_KEYS = {
  SAVED_POIS: 'timewalker_saved_pois',
  VISITED_POIS: 'timewalker_visited_pois',
  POI_CACHE: 'timewalker_poi_cache',
  ENRICHED_POIS: 'timewalker_enriched_pois',
  LAST_LOCATION: 'timewalker_last_location',
  USER_PREFERENCES: 'timewalker_preferences',
}

function getStorageItem(key, defaultValue = null) {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.warn(`Failed to read ${key} from storage:`, error)
    return defaultValue
  }
}

function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn(`Failed to write ${key} to storage:`, error)
    return false
  }
}

export function saveSavedPOIs(pois) {
  return setStorageItem(STORAGE_KEYS.SAVED_POIS, pois)
}

export function getSavedPOIs() {
  return getStorageItem(STORAGE_KEYS.SAVED_POIS, [])
}

export function saveVisitedPOIs(pois) {
  return setStorageItem(STORAGE_KEYS.VISITED_POIS, pois)
}

export function getVisitedPOIs() {
  return getStorageItem(STORAGE_KEYS.VISITED_POIS, [])
}

export function cachePOIs(key, data) {
  const cache = getStorageItem(STORAGE_KEYS.POI_CACHE, {})
  cache[key] = {
    data,
    timestamp: Date.now(),
  }
  return setStorageItem(STORAGE_KEYS.POI_CACHE, cache)
}

export function getCachedPOIs(key, maxAge = 3600000) {
  const cache = getStorageItem(STORAGE_KEYS.POI_CACHE, {})
  const entry = cache[key]
  if (!entry) return null
  if (Date.now() - entry.timestamp > maxAge) return null
  return entry.data
}

/** Bump when prompt/schema changes to invalidate persisted enrichments */
export const ENRICH_CACHE_VERSION = 5

export function cacheEnrichedPOI(poiId, data, options = {}) {
  const { detailEnriched = false, version = ENRICH_CACHE_VERSION, profileKey = '' } = options
  const cache = getStorageItem(STORAGE_KEYS.ENRICHED_POIS, {})
  cache[poiId] = {
    data,
    timestamp: Date.now(),
    version,
    detailEnriched,
    profileKey,
  }
  return setStorageItem(STORAGE_KEYS.ENRICHED_POIS, cache)
}

export function getCachedEnrichedEntry(poiId, profileKey = '') {
  const cache = getStorageItem(STORAGE_KEYS.ENRICHED_POIS, {})
  const entry = cache[poiId]
  if (!entry || entry.version !== ENRICH_CACHE_VERSION) return null
  if (profileKey && entry.profileKey && entry.profileKey !== profileKey) return null
  return entry
}

export function getCachedEnrichedPOI(poiId) {
  return getCachedEnrichedEntry(poiId)?.data ?? null
}

export function saveLastLocation(location) {
  return setStorageItem(STORAGE_KEYS.LAST_LOCATION, {
    ...location,
    timestamp: Date.now(),
  })
}

export function getLastLocation(maxAge = 86400000) {
  const location = getStorageItem(STORAGE_KEYS.LAST_LOCATION)
  if (!location) return null
  if (Date.now() - location.timestamp > maxAge) return null
  return location
}

export function saveUserPreferences(prefs) {
  const current = getUserPreferences()
  return setStorageItem(STORAGE_KEYS.USER_PREFERENCES, { ...current, ...prefs })
}

export function getUserPreferences() {
  return getStorageItem(STORAGE_KEYS.USER_PREFERENCES, {
    language: 'zh',
    mapExpanded: false,
    themeMode: 'system',
    notificationsEnabled: false,
  })
}

export function clearAllData() {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key)
  })
}

export function getStorageStats() {
  let totalSize = 0
  const stats = {}
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    const item = localStorage.getItem(key)
    const size = item ? new Blob([item]).size : 0
    stats[name] = { size, key }
    totalSize += size
  })
  return { stats, totalSize }
}