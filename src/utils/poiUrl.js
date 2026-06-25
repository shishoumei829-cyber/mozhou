/**
 * Deep-link paths for POI detail (/poi/:id + optional query for cold opens).
 */

export function buildPoiQueryParams(poi) {
  const params = new URLSearchParams()
  if (poi?.name) params.set('name', poi.name)
  if (poi?.lat != null && Number.isFinite(Number(poi.lat))) params.set('lat', String(poi.lat))
  if (poi?.lng != null && Number.isFinite(Number(poi.lng))) params.set('lng', String(poi.lng))
  if (poi?.address) params.set('addr', poi.address)
  return params
}

export function poiDetailPath(poi) {
  if (!poi?.id) return '/'
  const base = `/poi/${encodeURIComponent(String(poi.id))}`
  const qs = buildPoiQueryParams(poi).toString()
  return qs ? `${base}?${qs}` : base
}

export function buildPoiShareUrl(poi) {
  try {
    const path = poiDetailPath(poi).startsWith('/') ? poiDetailPath(poi) : `/${poiDetailPath(poi)}`
    return new URL(path, typeof window !== 'undefined' ? window.location.origin : 'http://localhost').href
  } catch {
    return poiDetailPath(poi)
  }
}

export function parsePoiFromLocation(location) {
  const path = typeof location === 'string' ? location : location?.pathname || ''
  const search = typeof location === 'string' ? '' : location?.search || ''
  const m = path.match(/^\/poi\/([^/]+)/)
  if (!m) return null
  let id
  try {
    id = decodeURIComponent(m[1])
  } catch {
    id = m[1]
  }
  const qs = new URLSearchParams(search)
  const lat = parseFloat(qs.get('lat'))
  const lng = parseFloat(qs.get('lng'))
  return {
    id,
    name: qs.get('name') || id,
    lat: Number.isFinite(lat) ? lat : undefined,
    lng: Number.isFinite(lng) ? lng : undefined,
    address: qs.get('addr') || '',
  }
}

export function resolvePoiFromStores(stub, savedItems, visitedItems, nearbyPOIs) {
  if (!stub?.id) return null
  const pool = [...(nearbyPOIs || []), ...(savedItems || []), ...(visitedItems || [])]
  const hit = pool.find((p) => String(p.id) === String(stub.id))
  if (hit) {
    return {
      ...hit,
      ...stub,
      name: stub.name || hit.name,
      lat: stub.lat ?? hit.lat,
      lng: stub.lng ?? hit.lng,
      address: stub.address || hit.address,
    }
  }
  return { ...stub }
}
