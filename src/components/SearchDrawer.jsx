import { useState, useRef, useEffect, useCallback, useMemo, useLayoutEffect } from 'react'
import AMapLoader from '@amap/amap-jsapi-loader'
import { t } from '../services/i18n.js'
import { CITY_PRESETS, cityDisplayName } from '../constants/cities.js'
import { citySealChar } from '../utils/poiCity.js'
import { useInkPageMotion } from '../hooks/useInkPageMotion.js'
import { inkListStagger } from '../animations/inkMotion.js'

const AMAP_KEY = import.meta.env.VITE_AMAP_KEY

const SEARCH_TYPES = '风景名胜|文物古迹|公园广场|寺庙道观|博物馆|名人故居|古村古镇'

const HOT_TAGS = ['北海老街', '侨港风情街', '银滩', '冠头岭', '涠洲岛']

const COLLECTION_META = {
  beihai: { subZh: '老街 · 侨港 · 银滩', subEn: 'Old Street · Yiagang · Silver Beach', icon: 'waves' },
  suzhou: { subZh: '拙政园 · 园林之母', subEn: 'Humble Admin · mother of gardens', icon: 'water_drop' },
  guilin: { subZh: '漓江 · 烟雨墨境', subEn: 'Li River · misty ink', icon: 'terrain' },
  beijing: { subZh: '故宫 · 皇家气象', subEn: 'Forbidden City · imperial grace', icon: 'brush' },
  hangzhou: { subZh: '西湖 · 断桥烟雨', subEn: 'West Lake · bridge in mist', icon: 'water' },
}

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

export default function SearchDrawer({ isOpen, onClose, onSelectPOI, userLocation, language }) {
  const [keyword, setKeyword] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [recent, setRecent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mozhou_search_recent') || '[]')
    } catch {
      return []
    }
  })
  const inputRef = useRef(null)
  const searchTimeoutRef = useRef(null)

  const collections = useMemo(
    () =>
      ['beihai', 'suzhou', 'hangzhou', 'beijing']
        .map((id) => CITY_PRESETS.find((c) => c.id === id))
        .filter(Boolean),
    []
  )

  const pageRef = useInkPageMotion([isOpen, language])
  const bodyRef = useRef(null)

  useLayoutEffect(() => {
    if (!isOpen || !bodyRef.current) return undefined
    return inkListStagger(bodyRef.current, '.search-ink-result, .search-ink-collection, .search-ink-chip')
  }, [isOpen, results.length, searched, recent.length])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 200)
    }
    if (!isOpen) {
      setKeyword('')
      setResults([])
      setSearched(false)
    }
  }, [isOpen])

  const rememberSearch = useCallback((term) => {
    const trimmed = term.trim()
    if (!trimmed) return
    setRecent((prev) => {
      const next = [trimmed, ...prev.filter((x) => x !== trimmed)].slice(0, 6)
      try {
        localStorage.setItem('mozhou_search_recent', JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })
  }, [])

  const handleSearch = useCallback(
    async (searchKeyword) => {
      if (!searchKeyword.trim() || !userLocation) return

      setLoading(true)
      setSearched(true)
      rememberSearch(searchKeyword)

      try {
        const AMap = await AMapLoader.load({
          key: AMAP_KEY,
          version: '2.0',
          plugins: ['AMap.PlaceSearch'],
        })

        return new Promise((resolve) => {
          const placeSearch = new AMap.PlaceSearch({
            type: SEARCH_TYPES,
            pageSize: 20,
            pageIndex: 1,
            extensions: 'base',
          })

          placeSearch.search(searchKeyword, [userLocation.lng, userLocation.lat], (status, result) => {
            if (status !== 'complete' || !result.poiList || !result.poiList.pois) {
              setResults([])
              setLoading(false)
              resolve()
              return
            }

            const pois = result.poiList.pois
              .filter((p) => p.name && p.location)
              .map((p) => ({
                id: p.id || `search-${Math.random().toString(36).slice(2)}`,
                name: p.name,
                lat: p.location.lat,
                lng: p.location.lng,
                address: p.address || '',
                type: p.type || '',
                tel: p.tel || '',
                _distance: userLocation
                  ? formatDistance(
                      calcDistance(userLocation.lat, userLocation.lng, p.location.lat, p.location.lng)
                    )
                  : '',
              }))

            if (userLocation) {
              pois.sort((a, b) => {
                const dA = calcDistance(userLocation.lat, userLocation.lng, a.lat, a.lng)
                const dB = calcDistance(userLocation.lat, userLocation.lng, b.lat, b.lng)
                return dA - dB
              })
            }

            setResults(pois)
            setLoading(false)
            resolve()
          })
        })
      } catch (error) {
        console.error('Search error:', error)
        setResults([])
        setLoading(false)
      }
    },
    [userLocation, rememberSearch]
  )

  const handleInputChange = (e) => {
    const value = e.target.value
    setKeyword(value)

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)

    if (value.trim()) {
      searchTimeoutRef.current = setTimeout(() => handleSearch(value), 500)
    } else {
      setResults([])
      setSearched(false)
    }
  }

  const runSearch = (term) => {
    setKeyword(term)
    handleSearch(term)
  }

  if (!isOpen) return null

  return (
    <div className="search-ink ink-motion-page" ref={pageRef}>
      <header className="search-ink-header" data-ink-item>
        <button type="button" className="search-ink-back" onClick={onClose} aria-label={t('detail.back', language)}>
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <span className="search-ink-brand">{t('app.brand', language)}</span>
      </header>

      <div className="search-ink-body" ref={bodyRef}>
        <div className="search-ink-field-wrap" data-ink-item>
          <span className="material-symbols-outlined search-ink-field-icon">search</span>
          <input
            ref={inputRef}
            className="search-ink-field"
            type="search"
            value={keyword}
            onChange={handleInputChange}
            placeholder={t('search.placeholderInk', language)}
            autoComplete="off"
          />
          {keyword && (
            <button
              type="button"
              className="search-ink-clear"
              onClick={() => {
                setKeyword('')
                setResults([])
                setSearched(false)
                inputRef.current?.focus()
              }}
              aria-label={language === 'en' ? 'Clear' : '清除'}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="search-ink-status">
            <div className="search-ink-spinner" />
            {t('search.searching', language)}
          </div>
        ) : results.length > 0 ? (
          <>
            <p className="search-ink-section-label">{t('search.results', language, { n: results.length })}</p>
            {results.map((poi) => (
              <button
                key={poi.id}
                type="button"
                className="search-ink-result"
                onClick={() => onSelectPOI(poi)}
              >
                <div className="search-ink-result-name">{poi.name}</div>
                <div className="search-ink-result-meta">
                  {poi._distance && `${poi._distance} · `}
                  {poi.address || poi.type || ''}
                </div>
              </button>
            ))}
          </>
        ) : searched ? (
          <div className="search-ink-status">
            <p>{t('search.empty', language)}</p>
            <p style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>{t('search.emptyHint', language)}</p>
          </div>
        ) : (
          <>
            {(recent.length > 0 ? recent : HOT_TAGS.slice(0, 3)).length > 0 && (
              <section>
                <h2 className="search-ink-section-label">{t('search.recentTitle', language)}</h2>
                <div className="search-ink-chips">
                  {(recent.length > 0 ? recent : HOT_TAGS.slice(0, 3)).map((tag) => (
                    <button key={tag} type="button" className="search-ink-chip" onClick={() => runSearch(tag)}>
                      <span className="material-symbols-outlined">history</span>
                      {tag}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="search-ink-section-label">{t('search.collectionsTitle', language)}</h2>
              <div className="search-ink-collections">
                {collections.map((city) => {
                  const meta = COLLECTION_META[city.id] || {}
                  const name = cityDisplayName(city, language)
                  return (
                    <button
                      key={city.id}
                      type="button"
                      className="search-ink-collection"
                      onClick={() => runSearch(name)}
                    >
                      <span className="search-ink-collection-watermark">{citySealChar(name)}</span>
                      <span className="material-symbols-outlined" style={{ position: 'absolute', top: 16, right: 16, opacity: 0.35 }}>
                        {meta.icon || 'landscape'}
                      </span>
                      <h3 className="search-ink-collection-name">{name}</h3>
                      <p className="search-ink-collection-sub">
                        {language === 'en' ? meta.subEn || name : meta.subZh || name}
                      </p>
                    </button>
                  )
                })}
              </div>
            </section>

            <section style={{ marginTop: 24 }}>
              <h2 className="search-ink-section-label">{t('search.hotTitle', language)}</h2>
              <div className="search-ink-chips">
                {HOT_TAGS.map((tag) => (
                  <button key={tag} type="button" className="search-ink-chip" onClick={() => runSearch(tag)}>
                    {tag}
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
