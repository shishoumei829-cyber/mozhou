import React, { useEffect, useState, useCallback, useRef, useLayoutEffect } from 'react'
import { t } from '../../services/i18n.js'
import { inkLaunchEnter } from '../../animations/inkMotion.js'

const AUTO_MS = 1800
const FADE_MS = 520

function InkBoatMark() {
  return (
    <svg
      className="launch-ink-boat"
      viewBox="0 0 120 72"
      width="120"
      height="72"
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        className="launch-boat-mist"
        d="M8 46 Q60 38 112 46"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.12"
      />
      <path
        className="launch-boat-ripple launch-boat-ripple--1"
        d="M34 52 Q60 48 86 52"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.18"
      />
      <path
        className="launch-boat-ripple launch-boat-ripple--2"
        d="M26 56 Q60 52 94 56"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.1"
      />
      <path
        className="launch-boat-hull"
        d="M28 44 C42 52 78 52 92 44 C88 48 32 48 28 44 Z"
        fill="currentColor"
        opacity="0.82"
      />
      <path
        className="launch-boat-cabin"
        d="M52 44 L58 34 L66 34 L72 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinejoin="round"
        opacity="0.72"
      />
      <path
        className="launch-boat-pole"
        d="M60 34 L60 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle className="launch-boat-figure" cx="60" cy="40" r="1.6" fill="currentColor" opacity="0.65" />
    </svg>
  )
}

export default function LaunchScreen({ onComplete, language }) {
  const [exiting, setExiting] = useState(false)
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    if (!rootRef.current) return undefined
    return inkLaunchEnter(rootRef.current)
  }, [language])

  const finish = useCallback(() => {
    if (exiting) return
    setExiting(true)
    window.setTimeout(onComplete, FADE_MS)
  }, [exiting, onComplete])

  useEffect(() => {
    const timer = window.setTimeout(finish, AUTO_MS)
    return () => window.clearTimeout(timer)
  }, [finish])

  return (
    <div
      ref={rootRef}
      className={`launch-screen launch-screen--ink ${exiting ? 'launch-screen--exit' : ''}`}
      onClick={finish}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          finish()
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={t('launch.tapSkip', language)}
    >
      <div className="launch-ink-mist launch-ink-mist--top" aria-hidden />
      <div className="launch-ink-mist launch-ink-mist--bottom" aria-hidden />

      <div className="launch-ink-center">
        <InkBoatMark />
        <h1 className="launch-ink-brand">{t('app.brand', language)}</h1>
      </div>

      <p className="launch-ink-skip">{t('launch.tapSkip', language)}</p>
    </div>
  )
}
