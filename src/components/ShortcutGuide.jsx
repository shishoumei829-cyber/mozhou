import React, { useCallback, useEffect, useState } from 'react'
import { t } from '../services/i18n.js'
import { getNearbyShortcutUrl } from '../utils/launchAction.js'
import { useInkOverlayMotion } from '../hooks/useInkOverlayMotion.js'

/**
 * 添加快捷方式：PWA 安装 + 复制「探索附近」深链接 + 平台说明。
 */
export default function ShortcutGuide({ language, toast }) {
  const [open, setOpen] = useState(false)
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const nearbyUrl = getNearbyShortcutUrl()

  useEffect(() => {
    const onBip = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', onBip)
    return () => window.removeEventListener('beforeinstallprompt', onBip)
  }, [])

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(nearbyUrl)
      toast?.success?.(t('shortcut.copied', language))
    } catch {
      toast?.warning?.(t('shortcut.copyFailed', language))
    }
  }, [language, nearbyUrl, toast])

  const installPwa = useCallback(async () => {
    if (!deferredPrompt) {
      toast?.info?.(t('shortcut.installHint', language))
      return
    }
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    setDeferredPrompt(null)
    if (outcome === 'accepted') {
      toast?.success?.(t('shortcut.installed', language))
    }
  }, [deferredPrompt, language, toast])

  const isIos =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !window.MSStream

  const rootRef = useInkOverlayMotion(open, [language])

  return (
    <>
      <div
        className="me-setting-row"
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setOpen(true)
          }
        }}
      >
        <div className="me-setting-left">
          <div className="me-setting-icon">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.6">
              <path d="M13 2L3 14h7l-1 8 10-12h-7l1-8z"/>
            </svg>
          </div>
          <span className="me-setting-label">{t('shortcut.title', language)}</span>
        </div>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--ink-s)" strokeWidth="1.8">
          <path d="M9 18l6-6-6-6"/>
        </svg>
      </div>

      {open && (
        <div className="shortcut-guide-backdrop" ref={rootRef} onClick={() => setOpen(false)} role="presentation">
          <div
            className="shortcut-guide-panel"
            data-ink-panel
            role="dialog"
            aria-modal="true"
            aria-labelledby="shortcut-guide-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="shortcut-guide-title" className="shortcut-guide-title tw-text-in" data-ink-item>
              {t('shortcut.title', language)}
            </h3>
            <p className="shortcut-guide-lead tw-text-in" data-ink-item>
              {t('shortcut.lead', language)}
            </p>

            {deferredPrompt && (
              <button type="button" className="shortcut-guide-primary tw-text-in" data-ink-item onClick={installPwa}>
                {t('shortcut.installApp', language)}
              </button>
            )}

            <div className="shortcut-guide-steps tw-text-in" data-ink-item>
              <p className="shortcut-guide-step-title">{t('shortcut.androidTitle', language)}</p>
              <ol>
                <li>{t('shortcut.androidStep1', language)}</li>
                <li>{t('shortcut.androidStep2', language)}</li>
              </ol>
              {isIos && (
                <>
                  <p className="shortcut-guide-step-title">{t('shortcut.iosTitle', language)}</p>
                  <ol>
                    <li>{t('shortcut.iosStep1', language)}</li>
                    <li>{t('shortcut.iosStep2', language)}</li>
                  </ol>
                </>
              )}
            </div>

            <div className="shortcut-guide-link-box tw-text-in" data-ink-item>
              <span className="shortcut-guide-link-label">{t('shortcut.linkLabel', language)}</span>
              <code className="shortcut-guide-link-url">{nearbyUrl}</code>
              <button type="button" className="shortcut-guide-copy" onClick={copyLink}>
                {t('shortcut.copy', language)}
              </button>
            </div>

            <button type="button" className="shortcut-guide-close" onClick={() => setOpen(false)}>
              {t('detail.back', language)}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
