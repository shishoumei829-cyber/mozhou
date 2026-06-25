import { useState, useEffect, useCallback, useRef } from 'react'
import { searchNearbyPOIs, enrichPOI } from '../services/poiService.js'
import { buildPlaceholderBrief } from '../utils/placeholderBrief.js'
import { mapPool, ENRICH_CONCURRENCY } from '../utils/enrichPool.js'

const FAILURE_TO_I18N_KEY = {
  amap_script_failed: 'home.fetchPoiAmapLoadFailed',
  network_timeout: 'home.fetchPoiNetworkTimeout',
  place_search_error: 'home.fetchPoiNetwork',
  place_search_throw: 'home.fetchPoiNetwork',
}

export default function useDynamicPOIs(position, { profile, language = 'zh', enabled = false } = {}) {
  const [pois, setPois] = useState([])
  const [address, setAddress] = useState(null)
  const [loading, setLoading] = useState(false)
  const [enriching, setEnriching] = useState(false)
  const [error, setError] = useState(null)
  const [count, setCount] = useState(0)

  const positionRef = useRef(position)
  const profileRef = useRef(profile)
  const languageRef = useRef(language)
  const searchingRef = useRef(false)
  const enrichedRef = useRef(new Set())

  useEffect(() => {
    positionRef.current = position
  }, [position])
  useEffect(() => {
    profileRef.current = profile
  }, [profile])
  useEffect(() => {
    languageRef.current = language
  }, [language])

  const enrichAllPOIs = useCallback(async (poiList) => {
    if (!poiList.length) return
    setEnriching(true)
    const profileSnap = profileRef.current
    const lang = languageRef.current

    await mapPool(poiList, ENRICH_CONCURRENCY, async (poi) => {
      if (enrichedRef.current.has(poi.id)) return
      enrichedRef.current.add(poi.id)
      try {
        const enriched = await enrichPOI(poi, { mode: 'short', profile: profileSnap, language: lang })
        setPois((prev) =>
          prev.map((p) =>
            p.id === poi.id ? { ...p, ...enriched, _loading: false, _enriched: !!enriched._enriched } : p
          )
        )
      } catch {
        setPois((prev) =>
          prev.map((p) =>
            p.id === poi.id ? { ...p, _loading: false, _enriched: false } : p
          )
        )
      }
    })

    setEnriching(false)
    setLoading(false)
  }, [])

  const searchAndLoad = useCallback(async () => {
    const pos = positionRef.current
    if (!pos || searchingRef.current) return

    searchingRef.current = true
    setLoading(true)
    setError(null)
    enrichedRef.current = new Set()

    try {
      const result = await searchNearbyPOIs(pos)
      setAddress(result.address)
      setCount(result.count)

      const lang = languageRef.current
      const basicPois = result.pois.map((p) => ({
        ...p,
        ...buildPlaceholderBrief(p, lang),
        location: p.address || '',
      }))

      basicPois.sort((a, b) => {
        const dA = calcDist(pos.lat, pos.lng, a.lat, a.lng)
        const dB = calcDist(pos.lat, pos.lng, b.lat, b.lng)
        return dA - dB
      })

      setPois(basicPois)

      if (result.count > 0) {
        enrichAllPOIs(basicPois)
      } else {
        setLoading(false)
      }

      const fr = result.failureReason
      if (fr && fr !== 'no_results') {
        const msgKey = FAILURE_TO_I18N_KEY[fr]
        if (msgKey) setError(msgKey)
      }
    } catch (e) {
      console.error('POI search error:', e)
      setError('error.networkError')
      setLoading(false)
    } finally {
      searchingRef.current = false
    }
  }, [enrichAllPOIs])

  useEffect(() => {
    if (!enabled) return
    if (!position) return
    searchAndLoad()
  }, [enabled, position?.lat, position?.lng, profile?.goal, profile?.interests?.join(','), language, searchAndLoad])

  return {
    pois,
    address,
    loading,
    enriching,
    error,
    count,
    refresh: searchAndLoad,
  }
}

function calcDist(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
