import React, { useEffect } from 'react'
import { t } from '../services/i18n.js'
import { INK_BG_SPOTLIGHT } from '../constants/shuiMoAssets.js'
import { useInkOverlayMotion } from '../hooks/useInkOverlayMotion.js'

/** 近处回响 — Stitch 水墨弹层 */
export default function PlaceSpotlight({
  alert,
  language,
  onDismiss,
  onView,
  onNavigate,
  autoDismissMs = 0,
}) {
  const rootRef = useInkOverlayMotion(!!alert?.poi, [alert?.poi?.id, alert?.kind])

  useEffect(() => {
    if (!alert || !autoDismissMs) return undefined
    const timer = setTimeout(() => onDismiss?.(), autoDismissMs)
    return () => clearTimeout(timer)
  }, [alert, autoDismissMs, onDismiss])

  if (!alert?.poi) return null

  const { kind, poi } = alert
  const isArrived = kind === 'arrived'
  const title = isArrived
    ? t('spotlight.arrivedEcho', language, { name: poi.name })
    : t('spotlight.nearbyEcho', language, { name: poi.name })

  const poem = isArrived
    ? t('spotlight.arrivedPoem', language)
    : poi.headline || poi.desc || t('spotlight.nearbyPoem', language)

  return (
    <div className="ink-spotlight-backdrop" ref={rootRef} onClick={onDismiss} role="presentation">
      <div
        className="ink-spotlight-panel"
        data-ink-panel
        role="dialog"
        aria-modal="true"
        aria-labelledby="ink-spotlight-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ink-spotlight-bg" aria-hidden>
          <img src={INK_BG_SPOTLIGHT} alt="" />
        </div>
        <div className="ink-spotlight-body">
          <div className="ink-spotlight-handle" aria-hidden />
          <h2 id="ink-spotlight-title" className="ink-spotlight-title" data-ink-item>
            {title}
          </h2>
          <p className="ink-spotlight-poem" data-ink-item>{poem}</p>
          <div className="ink-spotlight-actions" data-ink-item>
            <button type="button" className="ink-btn-ghost" onClick={onDismiss}>
              {t('spotlight.dismiss', language)}
            </button>
            <button
              type="button"
              className="ink-btn-seal"
              onClick={() => {
                onView?.(poi)
              }}
            >
              {t('spotlight.enter', language)}
            </button>
          </div>
          {!isArrived && (
            <button
              type="button"
              className="ink-btn-ghost"
              style={{ marginTop: 16, width: '100%' }}
              onClick={() => onNavigate?.(poi)}
            >
              {t('spotlight.navigate', language)}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
