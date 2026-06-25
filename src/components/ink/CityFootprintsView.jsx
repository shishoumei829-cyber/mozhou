import React, { useMemo } from 'react'
import { t } from '../../services/i18n.js'
import {
  citySealChar,
  formatVisitDate,
  formatPoiNameList,
  groupVisitedByCity,
} from '../../utils/poiCity.js'
import InkSubHeader from './InkSubHeader.jsx'
import { useInkPageMotion } from '../../hooks/useInkPageMotion.js'

const CITY_POEMS = {
  北海: '海风从骑楼间穿过，把腥咸和榕荫混在一起。',
  北京: '故宫红墙下的雪，掩埋了多少繁华。',
  西安: '长安城外的秋风，吹过千年的城垣。',
  杭州: '西湖断桥上的烟雨，惹得游人醉不归。',
}

function cityShortName(city) {
  return city.replace(/[省市区县]/g, '') || city
}

export default function CityFootprintsView({ visitedItems, onBack, language }) {
  const groups = useMemo(() => groupVisitedByCity(visitedItems), [visitedItems])
  const pageRef = useInkPageMotion([language, groups.length])

  return (
    <div ref={pageRef} className="ink-page ink-page--footprints ink-motion-page">
      <div className="ink-page-mist-bg" aria-hidden />
      <InkSubHeader brandMode onBack={onBack} language={language} />

      <main className="ink-page-main ink-page-main--footprints">
        <div className="footprints-hero">
          <h2 className="ink-page-display ink-page-display--footprints">
            {t('me.footprintsTitle', language)}
            <span className="ink-page-seal ink-page-seal--red" aria-hidden>
              {language === 'en' ? 'S' : '印'}
            </span>
          </h2>
          <p className="ink-page-lead">{t('me.footprintsSub', language)}</p>
        </div>

        {groups.length === 0 ? (
          <div className="ink-page-empty">
            <span className="material-symbols-outlined ink-page-empty-icon">location_on</span>
            <p>{t('me.statsEmpty', language)}</p>
          </div>
        ) : (
          <div className="footprints-track">
            <div className="footprints-ink-line" aria-hidden />
            {groups.map(({ city, pois, latestAt }, index) => {
              const shortCity = cityShortName(city)
              const poiLine = formatPoiNameList(pois, language)
              const poem =
                language === 'zh' && (CITY_POEMS[shortCity] || CITY_POEMS[city])
                  ? CITY_POEMS[shortCity] || CITY_POEMS[city]
                  : null

              return (
                <article
                  key={city}
                  className="footprints-node"
                  data-ink-item
                >
                  <div className={`footprints-dot ${index === 0 ? 'is-primary' : ''}`} aria-hidden />
                  <div className="footprints-card">
                    <span className="footprints-watermark font-calligraphy">{citySealChar(city)}</span>
                    <h3 className="footprints-city font-calligraphy">{shortCity || city}</h3>
                    <p className="footprints-poi-names">{poiLine}</p>
                    {poem && <p className="footprints-poem">{poem}</p>}
                    <div className="footprints-meta">
                      <span className="material-symbols-outlined">location_on</span>
                      <span className="footprints-meta-label">
                        {formatVisitDate(pois[0]?.visitedAt || latestAt, language)}
                        {pois.length > 1
                          ? language === 'en'
                            ? ` · ${pois.length} places`
                            : ` · ${pois.length}处`
                          : ''}
                      </span>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
