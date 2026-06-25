import React, { useMemo } from 'react'
import { t } from '../../services/i18n.js'
import { poiCityLabel } from '../../utils/poiCity.js'
import InkSubHeader from './InkSubHeader.jsx'
import PoiCoverImage from './PoiCoverImage.jsx'
import { useInkPageMotion } from '../../hooks/useInkPageMotion.js'

const LIST_ICONS = ['landscape', 'temple_buddhist', 'water', 'museum', 'park']

export default function YacangView({
  savedItems,
  visitedItems,
  onSelectPOI,
  onBack,
  language,
}) {
  const wantToGo = useMemo(
    () => savedItems.filter((s) => !visitedItems.some((v) => v.id === s.id)),
    [savedItems, visitedItems]
  )

  const [featured, second, ...rest] = wantToGo
  const pageRef = useInkPageMotion([language, wantToGo.length])

  return (
    <div ref={pageRef} className="ink-page ink-page--yacang ink-motion-page">
      <div className="ink-page-ambient" aria-hidden />
      <InkSubHeader brandMode onBack={onBack} language={language} />

      <main className="ink-page-main">
        <div className="ink-page-hero">
          <h2 className="ink-page-display">
            {t('saved.yacangTitle', language)}
            <span className="ink-page-seal" aria-hidden>
              {language === 'en' ? 'S' : '藏'}
            </span>
          </h2>
          <p className="ink-page-lead">{t('saved.yacangSub', language)}</p>
          <div className="ink-brush-divider ink-brush-divider--short" />
        </div>

        {wantToGo.length === 0 ? (
          <div className="ink-page-empty">
            <span className="material-symbols-outlined ink-page-empty-icon">favorite</span>
            <p>{t('saved.empty', language)}</p>
            <p className="ink-page-empty-hint">{t('saved.emptyHint', language)}</p>
          </div>
        ) : (
          <div className="yacang-grid">
            {featured && (
              <article className="yacang-featured">
                <button
                  type="button"
                  className="yacang-card yacang-card--featured"
                  onClick={() => onSelectPOI(featured)}
                >
                  <div className="yacang-featured-media">
                    <PoiCoverImage poi={featured} language={language} placeholderIndex={0} />
                    <span className="yacang-fav-badge material-symbols-outlined">favorite</span>
                  </div>
                  <div className="yacang-featured-body">
                    <div className="yacang-meta-row">
                      <span className="yacang-city-chip">{poiCityLabel(featured)}</span>
                    </div>
                    <h3 className="yacang-card-title">{featured.name}</h3>
                    <p className="yacang-card-desc">
                      {(featured.headline || featured.desc || featured.category || '—').slice(0, 80)}
                    </p>
                  </div>
                </button>
              </article>
            )}

            {second && (
              <article className="yacang-side">
                <button
                  type="button"
                  className="yacang-card yacang-card--tall"
                  onClick={() => onSelectPOI(second)}
                >
                  <div className="yacang-side-head">
                    <div>
                      <span className="yacang-city-label">{poiCityLabel(second)}</span>
                      <h3 className="yacang-card-title yacang-card-title--sm">{second.name}</h3>
                    </div>
                    <span className="material-symbols-outlined yacang-fav-icon">favorite</span>
                  </div>
                  <div className="yacang-side-media">
                    <PoiCoverImage poi={second} language={language} placeholderIndex={1} rounded="lg" />
                  </div>
                </button>
              </article>
            )}

            {rest.length > 0 && (
              <div className="yacang-list-block">
                <h4 className="yacang-list-label">{t('saved.moreMemories', language)}</h4>
                {rest.map((poi, index) => (
                  <React.Fragment key={poi.id}>
                    <button
                      type="button"
                      className="yacang-list-row"
                      onClick={() => onSelectPOI(poi)}
                    >
                      <div className="yacang-list-icon">
                        <span className="material-symbols-outlined">
                          {LIST_ICONS[index % LIST_ICONS.length]}
                        </span>
                      </div>
                      <h3 className="yacang-list-title">
                        {poiCityLabel(poi)} · {poi.name}
                      </h3>
                      <span className="material-symbols-outlined yacang-fav-icon yacang-fav-icon--ghost">
                        favorite
                      </span>
                    </button>
                    {index < rest.length - 1 && <div className="ink-brush-divider" />}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
