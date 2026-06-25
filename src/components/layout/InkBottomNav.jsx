import React, { useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../services/i18n.js'
import { inkNavPop, inkTap } from '../../animations/inkMotion.js'

const TABS = [
  { id: 'explore', path: '/', icon: 'explore', labelKey: 'nav.explore' },
  { id: 'discover', path: '/discover', icon: 'auto_awesome', labelKey: 'nav.discover' },
  { id: 'me', path: '/me', icon: 'person', labelKey: 'nav.me' },
]

export default function InkBottomNav({ currentTab, language }) {
  const navigate = useNavigate()
  const navRef = useRef(null)

  useLayoutEffect(() => {
    if (!navRef.current) return undefined
    return inkNavPop(navRef.current)
  }, [])

  return (
    <nav ref={navRef} className="ink-bottom-nav" aria-label={language === 'en' ? 'Main' : '主导航'}>
      {TABS.map((tab) => {
        const active = currentTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            className={`ink-nav-tab ${active ? 'is-active' : ''}`}
            onClick={(e) => {
              inkTap(e.currentTarget)
              navigate(tab.path)
            }}
            aria-current={active ? 'page' : undefined}
          >
            <span
              className="material-symbols-outlined"
              style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {tab.icon}
            </span>
            <span className="ink-nav-label">{t(tab.labelKey, language)}</span>
          </button>
        )
      })}
    </nav>
  )
}
