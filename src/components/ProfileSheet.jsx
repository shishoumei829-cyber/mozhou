import React from 'react'
import InterestOnboarding from './InterestOnboarding.jsx'
import { t } from '../services/i18n.js'
import { useInkOverlayMotion } from '../hooks/useInkOverlayMotion.js'

export default function ProfileSheet({ open, language, initialProfile, onComplete, onSkip }) {
  const rootRef = useInkOverlayMotion(open, [language])

  if (!open) return null

  return (
    <div className="profile-sheet-backdrop" ref={rootRef} role="presentation" onClick={onSkip}>
      <div
        className="profile-sheet-panel"
        data-ink-panel
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="profile-sheet-handle" aria-hidden />
        <InterestOnboarding
          language={language}
          initialProfile={initialProfile}
          onComplete={onComplete}
          onSkip={onSkip}
          variant="sheet"
        />
        <button type="button" className="profile-sheet-skip" onClick={onSkip}>
          {t('profile.skip', language)}
        </button>
      </div>
    </div>
  )
}
