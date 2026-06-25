import React, { useEffect, useRef } from 'react'
import { t } from '../services/i18n.js'
import { INK_BG_EXPLORE } from '../constants/shuiMoAssets.js'
import { useInkPageMotion } from '../hooks/useInkPageMotion.js'
import { inkBlobPulse, inkListStagger } from '../animations/inkMotion.js'

export default function ExploreHome({
  language,
  loading,
  locating,
  locateError,
  sessionActive,
  nearbyPOIs = [],
  onLaunch,
  onRelocate,
  onOpenCity,
  onSelectPOI,
}) {
  const active = !!sessionActive
  const echoes = nearbyPOIs.slice(0, 8)
  const pageRef = useInkPageMotion([language, active])
  const blobRef = useRef(null)
  const echoesRef = useRef(null)

  useEffect(() => {
    inkBlobPulse(blobRef.current, active)
    return () => {
      if (blobRef.current) inkBlobPulse(blobRef.current, false)
    }
  }, [active])

  useEffect(() => {
    if (!active || !echoes.length || !echoesRef.current) return undefined
    return inkListStagger(echoesRef.current)
  }, [active, echoes.length, echoes.map((p) => p.id).join(',')])

  const statusText = active
    ? loading || locating
      ? t('home.sensing', language)
      : t('home.launchStopHint', language)
    : t('home.launchSub', language)

  return (
    <div
      ref={pageRef}
      className={`explore-ink ink-motion-page ${active ? 'is-session-active' : 'is-session-idle'}`}
    >
      <div className="explore-ink-bg" aria-hidden>
        <img src={INK_BG_EXPLORE} alt="" />
      </div>

      <main className="explore-ink-main">
        {(locateError || locating) && !active && (
          <div className="explore-status explore-status--hint" data-ink-item role={locateError ? 'alert' : 'status'}>
            {locating && t('home.locatingHint', language)}
            {locateError && (
              <>
                {locateError}
                <div style={{ marginTop: 10, display: 'flex', gap: 16, justifyContent: 'center' }}>
                  <button type="button" className="ink-btn-ghost" onClick={onRelocate}>
                    {t('geo.retryGps', language)}
                  </button>
                  <button type="button" className="ink-btn-ghost" onClick={onOpenCity}>
                    {t('geo.pickCity', language)}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        <div className={`explore-blob-zone ${active ? 'is-active' : ''}`} data-ink-item>
          <button
            ref={blobRef}
            type="button"
            className={`explore-blob-btn ${active ? 'is-active' : ''}`}
            onClick={onLaunch}
            aria-pressed={active}
            aria-label={
              active ? t('home.launchStopHint', language) : t('home.launch', language)
            }
          >
            <span className={`explore-blob-label ${active ? 'is-horizontal' : ''}`}>
              {active ? t('home.launchActiveShort', language) : t('home.launchShort', language)}
            </span>
          </button>

          <p className={`explore-status ${active ? 'is-active' : ''}`}>{statusText}</p>
        </div>

        {active && echoes.length > 0 && (
          <section ref={echoesRef} className="explore-echoes" aria-label={t('home.echoes', language)}>
            <div className="explore-echoes-divider" data-ink-item>
              <span className="explore-echoes-title">{t('home.echoes', language)}</span>
            </div>
            {echoes.map((poi, index) => (
              <button
                key={poi.id}
                type="button"
                className="explore-echo-card"
                data-ink-item
                onClick={() => onSelectPOI?.(poi)}
              >
                <div className="explore-echo-icon">
                  <span className="material-symbols-outlined">landscape</span>
                </div>
                <div>
                  <div className="explore-echo-name">{poi.name}</div>
                  <p className="explore-echo-meta">
                    {poi._distanceLabel ||
                      poi.headline ||
                      poi._distance ||
                      poi.category ||
                      poi.address ||
                      ''}
                  </p>
                </div>
              </button>
            ))}
          </section>
        )}

        {active && !loading && echoes.length === 0 && (
          <p className="explore-status">{t('home.noPOINearby', language)}</p>
        )}
      </main>
    </div>
  )
}
