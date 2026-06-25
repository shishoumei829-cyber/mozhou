import React from 'react'
import { t } from '../../services/i18n.js'

export default function InkHeader({ language, onSearch, showSearch = false, cityLabel, onCityClick }) {
  return (
    <header className="ink-header">
      {showSearch ? (
        <button
          type="button"
          className="ink-header-btn"
          onClick={onSearch}
          aria-label={t('search.open', language)}
        >
          <span className="material-symbols-outlined">search</span>
        </button>
      ) : (
        <div className="ink-header-btn" aria-hidden />
      )}
      <h1 className="ink-header-title">{t('app.brand', language)}</h1>
      {cityLabel ? (
        <button
          type="button"
          className="ink-header-city"
          onClick={onCityClick}
          aria-label={language === 'en' ? 'Change city' : '切换城市'}
        >
          {cityLabel}
          <span className="material-symbols-outlined ink-header-city-chevron">expand_more</span>
        </button>
      ) : (
        <div className="ink-header-btn" aria-hidden />
      )}
    </header>
  )
}
