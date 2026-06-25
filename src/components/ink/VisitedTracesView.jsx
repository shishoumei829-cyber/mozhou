import React, { useMemo } from 'react'
import { t } from '../../services/i18n.js'
import { toClassicalCount } from '../../utils/chineseNumeral.js'
import {
  formatVisitDate,
  poiSummaryText,
} from '../../utils/poiCity.js'
import InkSubHeader from './InkSubHeader.jsx'
import PoiCoverImage from './PoiCoverImage.jsx'
import { useInkPageMotion } from '../../hooks/useInkPageMotion.js'

const LAYOUTS = ['a', 'b', 'c']

function TraceCard({ poi, rank, layout, language, onSelect }) {
  const rankLabel = language === 'en' ? String(rank).padStart(2, '0') : toClassicalCount(rank)

  return (
    <article className={`visited-trace visited-trace--${layout}`} data-ink-item>
      <button type="button" className="visited-trace-card" onClick={() => onSelect(poi)}>
        <span className="visited-trace-rank">{rankLabel}</span>
        <div className={`visited-trace-media visited-trace-media--${layout}`}>
          <PoiCoverImage poi={poi} language={language} placeholderIndex={rank} />
        </div>
        <div className={`visited-trace-body visited-trace-body--${layout}`}>
          <div className="visited-trace-head">
            <h2 className="visited-trace-name">{poi.name}</h2>
            <span className="visited-trace-date">{formatVisitDate(poi.visitedAt, language)}</span>
          </div>
          <p className="visited-trace-desc">{poiSummaryText(poi)}</p>
        </div>
      </button>
    </article>
  )
}

export default function VisitedTracesView({ visitedItems, onSelectPOI, onBack, language }) {
  const sorted = useMemo(
    () =>
      [...visitedItems].sort(
        (a, b) => new Date(b.visitedAt || 0) - new Date(a.visitedAt || 0)
      ),
    [visitedItems]
  )

  const pageRef = useInkPageMotion([language, sorted.length])

  return (
    <div ref={pageRef} className="ink-page ink-page--visited ink-motion-page">
      <InkSubHeader title={t('saved.tracesTitle', language)} onBack={onBack} language={language} />

      <main className="ink-page-main">
        <div className="visited-intro">
          <p className="visited-intro-poem">{t('saved.tracesPoem', language)}</p>
          <div className="ink-brush-divider ink-brush-divider--short" />
        </div>

        {sorted.length === 0 ? (
          <div className="ink-page-empty">
            <span className="material-symbols-outlined ink-page-empty-icon">history_edu</span>
            <p>{t('saved.tracesEmpty', language)}</p>
          </div>
        ) : (
          <div className="visited-timeline">
            {sorted.map((poi, index) => (
              <TraceCard
                key={poi.id}
                poi={poi}
                rank={index + 1}
                layout={LAYOUTS[index % LAYOUTS.length]}
                language={language}
                onSelect={onSelectPOI}
              />
            ))}
            <div className="visited-end-marker" aria-hidden>
              <div className="visited-end-dot" />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
