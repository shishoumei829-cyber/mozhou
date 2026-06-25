import { useState, useEffect, useCallback, useRef } from 'react'
import { searchNearbyPOIs, enrichPOI } from '../services/poiService.js'
import { buildPlaceholderBrief } from '../utils/placeholderBrief.js'
import { calcDistance } from '../utils/geo.js'
import { mapPool, ENRICH_CONCURRENCY } from '../utils/enrichPool.js'

const RANK_LIMIT = 12
const ENRICH_RANK_LIMIT = 10

const FAILURE_TO_I18N_KEY = {
  amap_script_failed: 'home.fetchPoiAmapLoadFailed',
  network_timeout: 'home.fetchPoiNetworkTimeout',
  place_search_error: 'home.fetchPoiNetwork',
  place_search_throw: 'home.fetchPoiNetwork',
}

/**
 * 按城市中心拉取附近文化/景点 POI，按距市中心排序；并对前列条目生成 AI 简报。
 */
export function useCityHotRankings(city, { profile, language = 'zh' } = {}) {
  const [rankings, setRankings] = useState([])
  const [loading, setLoading] = useState(false)
  const [enriching, setEnriching] = useState(false)
  const [errorKey, setErrorKey] = useState(null)

  const profileRef = useRef(profile)
  const languageRef = useRef(language)
  useEffect(() => {
    profileRef.current = profile
  }, [profile])
  useEffect(() => {
    languageRef.current = language
  }, [language])

  const enrichRankings = useCallback(async (poiList) => {
    const targets = poiList.slice(0, ENRICH_RANK_LIMIT)
    if (!targets.length) return
    setEnriching(true)
    const enrichedIds = new Set()

    await mapPool(targets, ENRICH_CONCURRENCY, async (poi) => {
      if (enrichedIds.has(poi.id)) return
      enrichedIds.add(poi.id)
      try {
        const enriched = await enrichPOI(poi, {
          mode: 'short',
          profile: profileRef.current,
          language: languageRef.current,
        })
        setRankings((prev) =>
          prev.map((p) =>
            p.id === poi.id
              ? { ...p, ...enriched, _loading: false, _enriched: !!enriched._enriched }
              : p
          )
        )
      } catch {
        setRankings((prev) =>
          prev.map((p) => (p.id === poi.id ? { ...p, _loading: false, _enriched: false } : p))
        )
      }
    })

    setEnriching(false)
  }, [])

  const load = useCallback(async () => {
    if (!city?.lat || !city?.lng) {
      setRankings([])
      return
    }

    setLoading(true)
    setErrorKey(null)
    setEnriching(false)

    try {
      const res = await searchNearbyPOIs({ lat: city.lat, lng: city.lng })
      if (res.failureReason && res.failureReason !== 'no_results') {
        setErrorKey(FAILURE_TO_I18N_KEY[res.failureReason] || 'error.networkError')
        setRankings([])
        return
      }

      const lang = languageRef.current
      const pois = (res.pois || [])
        .filter((p) => p.lat != null && p.lng != null)
        .map((p) => ({
          ...p,
          ...buildPlaceholderBrief(p, lang),
          _distanceMeters: calcDistance(city.lat, city.lng, p.lat, p.lng),
        }))
      pois.sort((a, b) => a._distanceMeters - b._distanceMeters)
      const sliced = pois.slice(0, RANK_LIMIT)
      setRankings(sliced)
      if (sliced.length) enrichRankings(sliced)
    } catch {
      setErrorKey('error.networkError')
      setRankings([])
    } finally {
      setLoading(false)
    }
  }, [city?.id, city?.lat, city?.lng, enrichRankings])

  useEffect(() => {
    load()
  }, [load, profile?.goal, profile?.interests?.join(','), language])

  return { rankings, loading, enriching, errorKey, refresh: load }
}
