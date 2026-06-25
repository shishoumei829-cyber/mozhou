import React, { useEffect, useState, useLayoutEffect, useRef } from 'react'
import { t } from '../services/i18n.js'
import { useInkOverlayMotion } from '../hooks/useInkOverlayMotion.js'
import { inkListStagger } from '../animations/inkMotion.js'

const HomeListSkeleton = ({ language }) => (
  <div className="tw-sheet-skeleton" aria-busy="true" aria-label={t('home.searching', language)}>
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="tw-sheet-skel-line" />
    ))}
  </div>
)

/**
 * 附近景点 — 手机底部弹窗（白底、铺满屏宽）
 */
export default function NearbySheet({
  open,
  onClose,
  nearbyPOIs,
  onSelectPOI,
  onNavigate,
  loading,
  enriching,
  language,
  onOpenRoutePlanner,
  visitedItems,
  poisFetchErrorKey,
  onOpenCityPicker,
}) {
  const [visible, setVisible] = useState(false)
  const rootRef = useInkOverlayMotion(open, [language, nearbyPOIs.length, loading])
  const listRef = useRef(null)

  useLayoutEffect(() => {
    if (!open || !listRef.current) return undefined
    return inkListStagger(listRef.current, '.tw-sheet-row, .tw-sheet-empty-cta')
  }, [open, nearbyPOIs.length, loading])

  useEffect(() => {
    if (open) {
      setVisible(true)
      document.body.classList.add('tw-sheet-open')
      return () => {
        document.body.classList.remove('tw-sheet-open')
      }
    }
    document.body.classList.remove('tw-sheet-open')
    const timer = setTimeout(() => setVisible(false), 300)
    return () => clearTimeout(timer)
  }, [open])

  if (!open && !visible) return null

  return (
    <div
      ref={rootRef}
      className={`tw-sheet-backdrop nearby-sheet ${open ? 'is-open' : 'is-closing'}`}
      onClick={onClose}
      role="presentation"
    >
      <div
        className={`tw-sheet-panel ${open ? 'is-open' : 'is-closing'}`}
        data-ink-panel
        role="dialog"
        aria-modal="true"
        aria-labelledby="nearby-sheet-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tw-sheet-handle" aria-hidden />

        <header className="tw-sheet-header">
          <div>
            <h2 id="nearby-sheet-title" className="tw-sheet-title tw-text-in" data-ink-item>
              {loading ? t('home.searching', language) : t('home.sheetTitle', language)}
            </h2>
            {enriching && (
              <p className="tw-sheet-caption tw-text-in" style={{ animationDelay: '0.05s' }}>
                {t('home.aiEnriching', language)}
              </p>
            )}
          </div>
          <button type="button" className="tw-sheet-close-btn" onClick={onClose} aria-label={t('detail.back', language)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </header>

        {poisFetchErrorKey && (
          <p className="tw-sheet-alert tw-text-in">{t(poisFetchErrorKey, language)}</p>
        )}

        {nearbyPOIs.length >= 2 && !loading && (
          <div className="tw-sheet-toolbar tw-text-in" style={{ animationDelay: '0.06s' }}>
            <button type="button" className="tw-sheet-toolbar-btn" onClick={onOpenRoutePlanner}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
              </svg>
              {t('route.route', language)}
            </button>
          </div>
        )}

        <div className="tw-sheet-body scrollbar-hide" ref={listRef}>
          {loading ? (
            <HomeListSkeleton language={language} />
          ) : nearbyPOIs.length > 0 ? (
            <ul className="tw-sheet-list">
              {nearbyPOIs.map((poi, i) => (
                <li key={poi.id} className="tw-text-in" style={{ animationDelay: `${0.04 + i * 0.04}s` }}>
                  <button type="button" className="tw-sheet-row" onClick={() => onSelectPOI(poi)}>
                    <span className="tw-sheet-row-icon">
                      {poi._loading ? (
                        <span className="loading-spinner-sm" />
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                        </svg>
                      )}
                    </span>
                    <span className="tw-sheet-row-text">
                      <span className="tw-sheet-row-title">
                        {poi.name}
                        {visitedItems?.some((v) => v.id === poi.id) && (
                          <span className="tw-sheet-tag">{language === 'en' ? 'Visited' : '已访问'}</span>
                        )}
                      </span>
                      <span className="tw-sheet-row-meta">
                        {poi._distanceLabel || poi._distance || '--'}
                        {poi.headline && poi._enriched
                          ? ` · ${poi.headline}`
                          : poi.category || poi.type || poi.address
                            ? ` · ${poi.category || poi.type || poi.address}`
                            : ''}
                      </span>
                    </span>
                    <svg className="tw-sheet-row-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 18l6-6-6-6"/>
                    </svg>
                  </button>
                  <div className="tw-sheet-row-actions">
                    <button type="button" className="tw-sheet-action" onClick={() => onSelectPOI(poi)}>
                      {t('home.view', language)}
                    </button>
                    <button type="button" className="tw-sheet-action" onClick={() => onNavigate(poi)}>
                      {t('home.openInMaps', language)}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="tw-sheet-empty">
              <div className="tw-sheet-empty-icon tw-text-in">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="10" r="3"/><path d="M12 2a8 8 0 00-8 8c0 5.4 7 11 8 11s8-5.6 8-11a8 8 0 00-8-8z"/>
                </svg>
              </div>
              <p className="tw-sheet-empty-title tw-text-in" style={{ animationDelay: '0.08s' }}>
                {t('home.noPOINearby', language)}
              </p>
              <p className="tw-sheet-empty-hint tw-text-in" style={{ animationDelay: '0.12s' }}>
                {t('home.noPOI', language)}
              </p>
              <button
                type="button"
                className="tw-sheet-empty-cta tw-text-in"
                style={{ animationDelay: '0.16s' }}
                onClick={onOpenCityPicker}
              >
                {t('home.emptyAction', language)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
