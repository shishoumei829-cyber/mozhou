import React, { useMemo, useState, useCallback, useRef } from 'react'
import { t } from '../services/i18n.js'
import { useInkPageMotion } from '../hooks/useInkPageMotion.js'
import {
  CITY_PRESETS,
  cityDisplayName,
  filterCities,
  resolveCityFromQuery,
  listSupportedCityNames,
} from '../constants/cities.js'
import { useCityHotRankings } from '../hooks/useCityHotRankings.js'
import { formatDistanceMeters } from '../utils/geo.js'
import { getUserProfile } from '../services/userProfile.js'
import { DISCOVER_PLACEHOLDER_IMAGES } from '../constants/shuiMoAssets.js'
import { searchPOIImage } from '../services/imageService.js'

function RankArticle({ poi, rank, language, onSelect, placeholderImg, reverse, index = 0 }) {
  const [img, setImg] = useState(placeholderImg)

  React.useEffect(() => {
    let cancelled = false
    searchPOIImage(poi.name, language)
      .then((r) => {
        if (!cancelled && r?.url) setImg(r.url)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [poi.name, language])

  const tags = (poi.tags || []).slice(0, 2)

  return (
    <article
      className="discover-rank-article"
      data-ink-item
    >
      <div className="discover-rank-card">
        <div style={{ display: 'flex', flexDirection: reverse ? 'column-reverse' : 'column', gap: 16 }}>
          <div style={{ width: '100%' }}>
            <img className="discover-rank-img" src={img} alt="" loading="lazy" />
          </div>
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 12,
                marginBottom: 10,
                flexDirection: reverse ? 'row-reverse' : 'row',
              }}
            >
              <span className="discover-rank-num">{String(rank).padStart(2, '0')}</span>
              <h3 className="discover-rank-name">{poi.name}</h3>
            </div>
            <p className="discover-rank-desc">
              {poi.headline || poi.desc || poi.category || poi.address || '—'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {tags.map((tag) => (
                  <span key={tag} className="discover-rank-tag">
                    #{tag}
                  </span>
                ))}
                {formatDistanceMeters(poi._distanceMeters) !== '--' && (
                  <span className="discover-rank-tag">{formatDistanceMeters(poi._distanceMeters)}</span>
                )}
              </div>
              <button type="button" className="discover-rank-enter" onClick={() => onSelect(poi)}>
                <span>{t('discover.enter', language)}</span>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

function CityPickerSheet({ open, onClose, language, activeCityId, onSelectCity }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const searchState = useMemo(() => resolveCityFromQuery(query), [query])
  const list = searchState.hasQuery ? searchState.matches : CITY_PRESETS

  if (!open) return null

  return (
    <div className="ink-city-picker-backdrop" onClick={onClose} role="presentation">
      <div
        className="ink-city-picker-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ink-city-picker-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ink-city-picker-handle" aria-hidden />
        <h2 id="ink-city-picker-title" className="ink-city-picker-title">
          {t('discover.pickCity', language)}
        </h2>
        <label className="discover-search-line ink-city-picker-search">
          <span className="material-symbols-outlined" style={{ opacity: 0.35, fontSize: 18 }}>
            search
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('discover.searchPlaceholder', language)}
            autoComplete="off"
          />
        </label>
        <ul className="ink-city-picker-list">
          {searchState.noMatch ? (
            <li className="ink-city-picker-empty">
              <p>{t('discover.searchNoMatch', language)}</p>
              <p>{t('discover.searchSupported', language, { cities: listSupportedCityNames(language) })}</p>
            </li>
          ) : (
            list.map((city) => (
              <li key={city.id}>
                <button
                  type="button"
                  className={`ink-city-picker-item ${city.id === activeCityId ? 'is-active' : ''}`}
                  onClick={() => {
                    onSelectCity(city)
                    setQuery('')
                    onClose()
                  }}
                >
                  {cityDisplayName(city, language)}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}

/**
 * 发现页：仅展示当前城市雅集排行；城市在顶栏右上角切换
 */
export default function DiscoverTab({
  language,
  defaultCityId,
  manualCityId,
  onSelectCity,
  onSelectPOI,
  userProfile,
  cityPickerOpen,
  onCloseCityPicker,
}) {
  const profile = userProfile || getUserProfile()

  const activeId = useMemo(() => {
    if (manualCityId && CITY_PRESETS.some((c) => c.id === manualCityId)) return manualCityId
    if (defaultCityId && CITY_PRESETS.some((c) => c.id === defaultCityId)) return defaultCityId
    return CITY_PRESETS[0]?.id
  }, [manualCityId, defaultCityId])

  const activeCity = useMemo(
    () => CITY_PRESETS.find((c) => c.id === activeId) || CITY_PRESETS[0],
    [activeId]
  )

  const { rankings, loading, enriching, errorKey } = useCityHotRankings(activeCity, {
    profile,
    language,
  })

  const handleSelectCity = useCallback(
    (city) => {
      onSelectCity?.(city)
    },
    [onSelectCity]
  )

  const pageRef = useInkPageMotion([activeId, language, rankings.length])

  return (
    <>
      <div ref={pageRef} className="discover-ink ink-motion-page">
        <h2 className="discover-hero-title" data-ink-item>{t('discover.rankTitle', language)}</h2>
        <p className="discover-hero-sub" data-ink-item>{t('discover.rankSubtitle', language)}</p>

        {enriching && (
          <p className="discover-rank-status">{t('discover.enriching', language)}</p>
        )}

        {loading && <p className="discover-rank-status">{t('home.searching', language)}</p>}

        {!loading && errorKey && (
          <p className="discover-rank-status is-error" role="alert">
            {t(errorKey, language)}
          </p>
        )}

        {!loading && !errorKey && rankings.length === 0 && (
          <p className="discover-rank-status">{t('discover.empty', language)}</p>
        )}

        {!loading &&
          rankings.map((poi, index) => (
            <RankArticle
              key={poi.id || index}
              poi={poi}
              rank={index + 1}
              index={index}
              language={language}
              onSelect={onSelectPOI}
              placeholderImg={DISCOVER_PLACEHOLDER_IMAGES[index % DISCOVER_PLACEHOLDER_IMAGES.length]}
              reverse={index % 2 === 1}
            />
          ))}
      </div>

      <CityPickerSheet
        open={cityPickerOpen}
        onClose={onCloseCityPicker}
        language={language}
        activeCityId={activeId}
        onSelectCity={handleSelectCity}
      />
    </>
  )
}
