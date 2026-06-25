import React from 'react'
import { t } from '../../services/i18n.js'

export default function InkSubHeader({ title, onBack, language, brandMode = false }) {
  return (
    <header className="ink-sub-header">
      <button
        type="button"
        className="ink-sub-header-back"
        onClick={onBack}
        aria-label={t('detail.back', language)}
      >
        <span className="material-symbols-outlined">arrow_back</span>
      </button>
      <h1 className="ink-sub-header-title">
        {brandMode ? t('app.brand', language) : title}
      </h1>
      <div className="ink-sub-header-spacer" aria-hidden />
    </header>
  )
}
