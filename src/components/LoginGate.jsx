import React, { useEffect, useState } from 'react'
import { t } from '../services/i18n.js'
import {
  fetchAuthConfig,
  loginAsGuest,
  startOAuthLogin,
} from '../services/auth.js'
import { useInkPageMotion } from '../hooks/useInkPageMotion.js'

function WeChatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9.5 4C6.5 4 4 6.2 4 9c0 1.5.8 2.8 2 3.6L5.5 15l2.8-1.4c.7.2 1.4.3 2.2.3 2.8 0 5.2-1.8 6-4.2C17.2 5.5 13.5 4 9.5 4z"
        fill="currentColor"
      />
      <path
        d="M14.5 10c3.3 0 6 2.2 6 5s-2.7 5-6 5c-.8 0-1.6-.1-2.3-.3L10 21l.8-3.2c-1.5-.9-2.5-2.4-2.5-4.3 0-2.8 2.7-5 5.7-5 1.2 0 2.3.3 3.3.8"
        fill="currentColor"
        opacity="0.85"
      />
    </svg>
  )
}

function QQIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M12 3c-5 0-9 3.1-9 7 0 2.2 1.1 4.2 2.9 5.5-.1.7-.4 2.2-.9 4.1 0 0 2.4-1 4-1.8 1 .3 2 .5 3 .5 5 0 9-3.1 9-7s-4-7.7-9-7.7z"
      />
    </svg>
  )
}

export default function LoginGate({ language, onLoggedIn, toast }) {
  const [loading, setLoading] = useState(null)
  const [config, setConfig] = useState({ wechat: false, qq: false, guest: true })
  const pageRef = useInkPageMotion([language, config.wechat, config.qq])

  useEffect(() => {
    fetchAuthConfig().then(setConfig)
  }, [])

  const handleOAuth = (provider) => {
    if (loading) return
    setLoading(provider)
    startOAuthLogin(provider)
  }

  const handleGuest = async () => {
    if (loading) return
    setLoading('guest')
    try {
      await loginAsGuest(language)
      toast?.success?.(t('auth.welcome', language))
      onLoggedIn()
    } catch {
      toast?.error?.(t('auth.loginFailed', language))
    } finally {
      setLoading(null)
    }
  }

  const footnote = !config.wechat && !config.qq
    ? t('auth.oauthNotConfigured', language)
    : t('auth.oauthNote', language)

  return (
    <div className="login-gate">
      <div className="login-gate-bg" aria-hidden />
      <div ref={pageRef} className="login-gate-panel ink-motion-page">
        <div className="login-gate-seal" aria-hidden data-ink-item>
          {language === 'en' ? 'M' : '墨'}
        </div>
        <h1 className="login-gate-title" data-ink-item>{t('app.brand', language)}</h1>
        <p className="login-gate-lead" data-ink-item>{t('auth.lead', language)}</p>

        <div className="login-gate-actions">
          {config.wechat && (
            <button
              type="button"
              className="login-gate-btn login-gate-btn--wechat"
              data-ink-item
              disabled={!!loading}
              onClick={() => handleOAuth('wechat')}
            >
              <span className="login-gate-btn-icon">
                <WeChatIcon />
              </span>
              <span>
                {loading === 'wechat' ? t('auth.signingIn', language) : t('auth.wechat', language)}
              </span>
            </button>
          )}
          {config.qq && (
            <button
              type="button"
              className="login-gate-btn login-gate-btn--qq"
              data-ink-item
              disabled={!!loading}
              onClick={() => handleOAuth('qq')}
            >
              <span className="login-gate-btn-icon">
                <QQIcon />
              </span>
              <span>{loading === 'qq' ? t('auth.signingIn', language) : t('auth.qq', language)}</span>
            </button>
          )}
          {config.guest && (
            <button
              type="button"
              className="login-gate-btn login-gate-btn--guest"
              data-ink-item
              disabled={!!loading}
              onClick={handleGuest}
            >
              {loading === 'guest' ? t('auth.signingIn', language) : t('auth.guest', language)}
            </button>
          )}
        </div>

        <p className="login-gate-footnote">{footnote}</p>
      </div>
    </div>
  )
}
