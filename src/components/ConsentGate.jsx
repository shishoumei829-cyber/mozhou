import React, { useState, useLayoutEffect, useRef } from 'react'
import { t } from '../services/i18n.js'
import { inkOverlayEnter } from '../animations/inkMotion.js'

const CONSENT_KEY = 'timewalker_consent_v1'

export function hasConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY) === '1'
  } catch {
    return false
  }
}

export default function ConsentGate({ language, onShowPrivacy, onShowTerms, onAccepted }) {
  const [agreed, setAgreed] = useState(false)
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    if (!rootRef.current) return undefined
    return inkOverlayEnter(rootRef.current)
  }, [language])

  const handleAccept = () => {
    if (!agreed) return
    try {
      localStorage.setItem(CONSENT_KEY, '1')
    } catch {
      /* ignore */
    }
    onAccepted()
  }

  return (
    <div
      ref={rootRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        background: 'rgba(26,21,23,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        data-ink-panel
        style={{
          width: '100%',
          maxWidth: 360,
          borderRadius: 18,
          background: '#fff',
          padding: '22px 20px 18px',
          boxShadow: '0 16px 48px rgba(0,0,0,0.12)',
        }}
      >
        <h2 data-ink-item style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink)', marginBottom: 8 }}>
          {language === 'en' ? `Welcome to ${t('app.brand', language)}` : `欢迎使用${t('app.brand', language)}`}
        </h2>
        <p data-ink-item style={{ fontSize: 12, color: 'var(--ink-m)', lineHeight: 1.55, marginBottom: 14 }}>
          {language === 'en'
            ? 'We use your location for nearby places and Amap map tiles. Optional AI guides send place names to your configured AI provider. Preferences stay on your device only.'
            : '为展示附近景点与地图，我们需要位置权限；若使用 AI 解读，将向所配置的 AI 服务发送景点名称等文本。偏好设置仅保存在本机。请先阅读并同意相关条款。'}
        </p>
        <label
          data-ink-item
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            fontSize: 11,
            color: 'var(--ink-m)',
            cursor: 'pointer',
            marginBottom: 16,
          }}
        >
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            style={{ marginTop: 2 }}
          />
          <span>
            {language === 'en' ? (
              <>
                I have read and agree to the{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    onShowPrivacy()
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    padding: 0,
                    color: 'var(--sk-m)',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 'inherit',
                  }}
                >
                  Privacy Policy
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    onShowTerms()
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    padding: 0,
                    color: 'var(--sk-m)',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 'inherit',
                  }}
                >
                  Terms of Service
                </button>
                .
              </>
            ) : (
              <>
                我已阅读并同意
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    onShowPrivacy()
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    padding: 0,
                    marginLeft: 4,
                    color: 'var(--sk-m)',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 'inherit',
                  }}
                >
                  《隐私政策》
                </button>
                与
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    onShowTerms()
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    padding: 0,
                    marginLeft: 4,
                    color: 'var(--sk-m)',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 'inherit',
                  }}
                >
                  《用户协议》
                </button>
              </>
            )}
          </span>
        </label>
        <button
          type="button"
          data-ink-item
          disabled={!agreed}
          onClick={handleAccept}
          style={{
            width: '100%',
            padding: '12px 0',
            borderRadius: 14,
            border: 'none',
            background: agreed ? 'var(--sk)' : 'var(--bd-m)',
            color: '#fff',
            fontSize: 14,
            fontWeight: 600,
            cursor: agreed ? 'pointer' : 'not-allowed',
          }}
        >
          {language === 'en' ? 'Continue' : '进入应用'}
        </button>
      </div>
    </div>
  )
}
