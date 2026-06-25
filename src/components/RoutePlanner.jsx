import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react'
import { t } from '../services/i18n.js'
import { sumWalkingLegs } from '../services/routeWalking.js'
import { openRouteFirstStop } from '../utils/openExternalMap.js'
import { useToast } from './Toast.jsx'
import { inkOverlayEnter, inkListStagger } from '../animations/inkMotion.js'

const AMAP_KEY_ROUTE = import.meta.env.VITE_AMAP_KEY

function calcDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function formatDistance(meters) {
  if (meters < 1000) return Math.round(meters) + 'm'
  return (meters / 1000).toFixed(1) + 'km'
}

function formatDuration(minutes, language) {
  if (language === 'en') {
    if (minutes < 60) return `${Math.round(minutes)} min`
    const hours = Math.floor(minutes / 60)
    const mins = Math.round(minutes % 60)
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
  }
  if (minutes < 60) return `${Math.round(minutes)}分钟`
  const hours = Math.floor(minutes / 60)
  const mins = Math.round(minutes % 60)
  return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
}

function optimizeRoute(pois, startLocation) {
  if (pois.length <= 1) return pois
  const visited = new Set()
  const route = []
  let current = startLocation
  while (visited.size < pois.length) {
    let nearest = null
    let nearestDist = Infinity
    for (const poi of pois) {
      if (visited.has(poi.id)) continue
      const dist = calcDistance(current.lat, current.lng, poi.lat, poi.lng)
      if (dist < nearestDist) {
        nearestDist = dist
        nearest = poi
      }
    }
    if (nearest) {
      visited.add(nearest.id)
      route.push({ ...nearest, _routeDistance: nearestDist, _routeDistanceFormatted: formatDistance(nearestDist) })
      current = { lat: nearest.lat, lng: nearest.lng }
    }
  }
  return route
}

function estimateWalkingTime(d) { return d / 80 }
function estimateDrivingTime(d) { return d / 500 }

export default function RoutePlanner({ pois, userLocation, language, onSelectPOI, onClose }) {
  const toast = useToast()
  const rootRef = useRef(null)
  const listRef = useRef(null)
  const [selectedPOIs, setSelectedPOIs] = useState([])
  const [routeMode, setRouteMode] = useState('walking')
  const [walkingTotals, setWalkingTotals] = useState(null)
  const [walkingLoading, setWalkingLoading] = useState(false)

  const optimizedRoute = useMemo(() => {
    if (selectedPOIs.length < 2) return []
    return optimizeRoute(selectedPOIs, userLocation || { lat: 0, lng: 0 })
  }, [selectedPOIs, userLocation])

  const totalDistance = useMemo(() => {
    if (optimizedRoute.length < 2) return 0
    let total = 0
    for (let i = 1; i < optimizedRoute.length; i++) total += optimizedRoute[i]._routeDistance
    if (userLocation) total += calcDistance(userLocation.lat, userLocation.lng, optimizedRoute[0].lat, optimizedRoute[0].lng)
    return total
  }, [optimizedRoute, userLocation])

  const totalTime = useMemo(() => ({
    walking: estimateWalkingTime(totalDistance),
    driving: estimateDrivingTime(totalDistance),
  }), [totalDistance])

  useEffect(() => {
    if (optimizedRoute.length < 2) {
      setWalkingTotals(null)
      setWalkingLoading(false)
      return
    }
    const pts = []
    if (userLocation?.lng != null && userLocation?.lat != null) {
      pts.push([userLocation.lng, userLocation.lat])
    }
    optimizedRoute.forEach((p) => {
      if (p.lng != null && p.lat != null) pts.push([p.lng, p.lat])
    })
    if (pts.length < 2) {
      setWalkingTotals(null)
      setWalkingLoading(false)
      return
    }
    let cancelled = false
    setWalkingTotals(null)
    setWalkingLoading(true)
    sumWalkingLegs(pts, AMAP_KEY_ROUTE).then((res) => {
      if (cancelled) return
      setWalkingLoading(false)
      setWalkingTotals(res)
    })
    return () => {
      cancelled = true
    }
  }, [optimizedRoute, userLocation])

  const displayDistance =
    routeMode === 'walking' && walkingTotals?.distanceMeters != null
      ? walkingTotals.distanceMeters
      : totalDistance

  const displayWalkingMinutes =
    walkingTotals?.timeSeconds != null ? walkingTotals.timeSeconds / 60 : totalTime.walking

  const togglePOI = (poi) => {
    setSelectedPOIs(prev => {
      const exists = prev.find(p => p.id === poi.id)
      if (exists) return prev.filter(p => p.id !== poi.id)
      return [...prev, poi]
    })
  }

  const isSelected = (poi) => selectedPOIs.some(p => p.id === poi.id)

  useLayoutEffect(() => {
    if (!rootRef.current) return undefined
    return inkOverlayEnter(rootRef.current)
  }, [language])

  useLayoutEffect(() => {
    if (!listRef.current) return undefined
    return inkListStagger(listRef.current, '.route-poi-item')
  }, [pois.length, selectedPOIs.length])

  return (
    <div className="route-sheet-overlay" ref={rootRef}>
      <div className="route-sheet" data-ink-panel>
        <div className="route-sheet-header" data-ink-item>
          <div>
            <h2 className="route-sheet-title">{t('route.title', language)}</h2>
            <p className="route-sheet-subtitle">{t('route.subtitle', language)}</p>
          </div>
          <button type="button" className="route-sheet-close" onClick={onClose} aria-label={t('detail.back', language)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="route-sheet-body" ref={listRef}>
          <div style={{ marginBottom: 18 }}>
            <div className="route-section-title">{t('route.available', language)} ({pois.length})</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {pois.map(poi => (
                <div
                  key={poi.id}
                  className={`route-poi-item ${isSelected(poi) ? 'selected' : ''}`}
                  onClick={() => togglePOI(poi)}
                >
                  <div className={`route-check ${isSelected(poi) ? 'checked' : ''}`}>
                    {isSelected(poi) && (
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="route-step-name">{poi.name}</div>
                    <div className="route-step-dist">{poi._distance || ''} · {poi.category || poi.type || ''}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {optimizedRoute.length >= 2 && (
            <div style={{
              background: 'linear-gradient(135deg, var(--sk-p) 0%, rgba(255,255,255,0.6) 100%)',
              borderRadius: 'var(--radius-md)',
              padding: 18,
              marginBottom: 18,
            }}>
              <div className="route-section-title" style={{ marginBottom: 14 }}>{t('route.optimized', language)}</div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <button className={`route-mode-btn ${routeMode === 'walking' ? 'active' : ''}`} onClick={() => setRouteMode('walking')}>
                  {t('route.walking', language)}
                </button>
                <button className={`route-mode-btn ${routeMode === 'driving' ? 'active' : ''}`} onClick={() => setRouteMode('driving')}>
                  {t('route.driving', language)}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
                <div className="route-stat-card">
                  <div className="route-stat-value">
                    {routeMode === 'walking' && walkingLoading
                      ? '…'
                      : formatDistance(displayDistance)}
                  </div>
                  <div className="route-stat-label">{t('route.totalDistance', language)}</div>
                </div>
                <div className="route-stat-card">
                  <div className="route-stat-value">
                    {routeMode === 'walking' && walkingLoading ? (
                      <span style={{ fontSize: 12 }}>{t('route.walkingCalculating', language)}</span>
                    ) : (
                      formatDuration(
                        routeMode === 'walking' ? displayWalkingMinutes : totalTime.driving,
                        language
                      )
                    )}
                  </div>
                  <div className="route-stat-label">{t('route.estimatedTime', language)}</div>
                </div>
              </div>

              <button
                type="button"
                className="route-open-maps-btn"
                onClick={() => {
                  if (!openRouteFirstStop(optimizedRoute, language)) {
                    toast.warning(language === 'en' ? 'Could not open maps' : '无法打开地图应用')
                  }
                }}
              >
                {t('route.openInMaps', language)}
              </button>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {optimizedRoute.map((poi, index) => (
                  <div key={poi.id}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}>
                      <div className="route-step-number">{index + 1}</div>
                      <div style={{ flex: 1 }}>
                        <div className="route-step-name">{poi.name}</div>
                        {index > 0 && (
                          <div className="route-step-dist">
                            {t('route.fromPrevious', language)}: {poi._routeDistanceFormatted}
                          </div>
                        )}
                      </div>
                      <button className="route-step-view" onClick={() => onSelectPOI(poi)}>
                        {t('route.view', language)}
                      </button>
                    </div>
                    {index < optimizedRoute.length - 1 && <div className="route-step-line" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedPOIs.length < 2 && (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <div className="empty-state-icon">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--ink-xs)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
                </svg>
              </div>
              <p className="empty-state-text">{t('route.selectHint', language)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}