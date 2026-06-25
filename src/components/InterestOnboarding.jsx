import React, { useState } from 'react'
import { t } from '../services/i18n.js'
import { USER_GOALS, INTEREST_TAGS, MAX_INTERESTS } from '../constants/userProfile.js'

export default function InterestOnboarding({
  language,
  initialProfile,
  onComplete,
  variant = 'fullscreen',
}) {
  const [goal, setGoal] = useState(initialProfile?.goal || 'learn')
  const [interests, setInterests] = useState(() =>
    Array.isArray(initialProfile?.interests) && initialProfile.interests.length
      ? initialProfile.interests.slice(0, MAX_INTERESTS)
      : ['history']
  )

  const toggleInterest = (id) => {
    setInterests((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev
      }
      if (prev.length >= MAX_INTERESTS) return prev
      return [...prev, id]
    })
  }

  const handleSubmit = () => {
    onComplete({ goal, interests: interests.slice(0, MAX_INTERESTS) })
  }

  const canSubmit = interests.length >= 1 && USER_GOALS.some((g) => g.id === goal)
  const isSheet = variant === 'sheet'

  const body = (
    <>
      <h1 className={isSheet ? 'interest-sheet-title' : 'interest-onboarding-title'} data-ink-item>
        {t('profile.title', language)}
      </h1>
      <p className={isSheet ? 'interest-sheet-lead' : 'interest-onboarding-lead'} data-ink-item>
        {t('profile.lead', language)}
      </p>

      <section className="interest-section" data-ink-item>
        <h2 className="interest-section-label">{t('profile.goalTitle', language)}</h2>
        <div className="interest-chip-grid goal-grid">
          {USER_GOALS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`interest-chip ${goal === g.id ? 'selected' : ''}`}
              onClick={() => setGoal(g.id)}
            >
              <span className="interest-chip-icon" aria-hidden>
                {g.icon}
              </span>
              <span>{t(`profile.goal.${g.id}`, language)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="interest-section" data-ink-item>
        <h2 className="interest-section-label">
          {t('profile.interestTitle', language)}
          <span className="interest-section-hint">
            {t('profile.interestHint', language, { max: MAX_INTERESTS })}
          </span>
        </h2>
        <div className="interest-chip-grid">
          {INTEREST_TAGS.map((tag) => {
            const selected = interests.includes(tag.id)
            const disabled = !selected && interests.length >= MAX_INTERESTS
            return (
              <button
                key={tag.id}
                type="button"
                className={`interest-chip ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
                onClick={() => !disabled && toggleInterest(tag.id)}
                disabled={disabled}
              >
                <span className="interest-chip-icon" aria-hidden>
                  {tag.icon}
                </span>
                <span>{t(`profile.interest.${tag.id}`, language)}</span>
              </button>
            )
          })}
        </div>
      </section>

      <button type="button" className="interest-submit" data-ink-item disabled={!canSubmit} onClick={handleSubmit}>
        {t('profile.continue', language)}
      </button>
    </>
  )

  if (isSheet) {
    return <div className="interest-onboarding-sheet-body">{body}</div>
  }

  return (
    <div className="interest-onboarding">
      <div className="interest-onboarding-inner">{body}</div>
    </div>
  )
}
