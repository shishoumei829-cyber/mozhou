import { USE_DEMO_LOCATION } from './defaultLocation.js'

/** @typedef {'locating'|'demo'|'gps'|'city'|'fallback'} LocationMode */

export function resolveLocationMode({
  mapLocating,
  pickedCityId,
  locateError,
  lastMetaSource,
}) {
  if (mapLocating) return 'locating'
  if (USE_DEMO_LOCATION) return 'demo'
  if (pickedCityId) return 'city'
  if (lastMetaSource === 'gps') return 'gps'
  if (locateError) return null
  return lastMetaSource === 'city' ? 'city' : 'gps'
}
