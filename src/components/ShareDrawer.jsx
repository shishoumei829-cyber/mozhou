import { useState, useEffect } from 'react'
import QRCode from 'qrcode'
import { useToast } from './Toast.jsx'
import { buildPoiShareUrl } from '../utils/poiUrl.js'
import { t } from '../services/i18n.js'
import { useInkOverlayMotion } from '../hooks/useInkOverlayMotion.js'

export default function ShareDrawer({ isOpen, onClose, poi, language }) {
  const [copied, setCopied] = useState(false)
  const [qrSrc, setQrSrc] = useState('')
  const toast = useToast()
  const rootRef = useInkOverlayMotion(isOpen, [poi?.id, language])

  const shareUrl = poi ? buildPoiShareUrl(poi) : ''
  const shareTitle = poi ? `${poi.name} · ${t('app.name', language)}` : ''
  const shareText = poi
    ? poi.desc
      ? `${poi.name}: ${poi.desc.slice(0, 100)}…`
      : `${poi.name} — ${t('share.subtitle', language)}`
    : ''

  useEffect(() => {
    if (!isOpen || !poi || !shareUrl) {
      setQrSrc('')
      return
    }
    let cancelled = false
    QRCode.toDataURL(shareUrl, { margin: 1, width: 168, color: { dark: '#3d2930', light: '#ffffff' } })
      .then((url) => {
        if (!cancelled) setQrSrc(url)
      })
      .catch(() => {
        if (!cancelled) setQrSrc('')
      })
    return () => {
      cancelled = true
    }
  }, [isOpen, poi, shareUrl])

  if (!isOpen || !poi) return null

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        })
        toast.success(language === 'en' ? 'Shared successfully' : '分享成功')
      } catch (error) {
        if (error.name !== 'AbortError') {
          toast.error(language === 'en' ? 'Share failed' : '分享失败')
        }
      }
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success(language === 'en' ? 'Link copied' : '链接已复制')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast.error(language === 'en' ? 'Copy failed' : '复制失败')
    }
  }

  const handleCopyText = async () => {
    const text = `${poi.name}\n${shareText}\n${shareUrl}`
    try {
      await navigator.clipboard.writeText(text)
      toast.success(language === 'en' ? 'Content copied' : '内容已复制')
    } catch (error) {
      toast.error(language === 'en' ? 'Copy failed' : '复制失败')
    }
  }

  const shareOptions = [
    {
      id: 'native',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
        </svg>
      ),
      label: language === 'en' ? 'Share' : '分享',
      onClick: handleNativeShare,
      show: !!navigator.share,
    },
    {
      id: 'copy',
      icon: copied ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#52c41a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--sk-m)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
      ),
      label: copied
        ? (language === 'en' ? 'Copied' : '已复制')
        : (language === 'en' ? 'Copy link' : '复制链接'),
      onClick: handleCopyLink,
      show: true,
    },
    {
      id: 'wechat',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#07c160">
          <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348z"/>
        </svg>
      ),
      label: 'WeChat',
      onClick: async () => {
        const text = `${poi.name}\n${shareText}\n${shareUrl}`
        try {
          await navigator.clipboard.writeText(text)
          toast.success(
            language === 'en' ? 'Copied — paste into WeChat' : '已复制，可粘贴到微信发送'
          )
        } catch {
          toast.info(language === 'en' ? 'Copy the link below for WeChat' : '请复制下方链接到微信分享')
        }
      },
      show: true,
    },
    {
      id: 'weibo',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="#e6162d">
          <path d="M10.098 20.323c-3.977.391-7.414-1.406-7.672-4.02-.259-2.609 2.759-5.047 6.74-5.441 3.979-.394 7.413 1.404 7.671 4.018.259 2.6-2.759 5.049-6.739 5.443z"/>
        </svg>
      ),
      label: 'Weibo',
      onClick: () => {
        const text = encodeURIComponent(`${poi.name} ${shareText} ${shareUrl}`)
        window.open(`https://service.weibo.com/share/share.php?title=${text}`, '_blank')
      },
      show: true,
    },
  ]

  const visibleOptions = shareOptions.filter(opt => opt.show)

  return (
    <div
      ref={rootRef}
      style={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'rgba(0,0,0,0.35)',
      zIndex: 300,
    }} onClick={onClose}>
      <div
        data-ink-panel
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: '20px 20px 0 0',
          padding: '20px 20px 34px',
        }}
      >
        <div style={{
          width: 36,
          height: 4,
          borderRadius: 2,
          background: 'var(--bd-m)',
          margin: '0 auto 16px',
        }}/>
        <div style={{
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--ink)',
          marginBottom: 4,
          textAlign: 'center',
        }} data-ink-item>
          {poi.name}
        </div>
        <div style={{
          fontSize: 11,
          color: 'var(--ink-s)',
          marginBottom: 16,
          textAlign: 'center',
          wordBreak: 'break-all',
          padding: '0 8px',
        }} data-ink-item>
          {shareUrl}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${visibleOptions.length}, 1fr)`,
          gap: 16,
        }}>
          {visibleOptions.map(option => (
            <button
              key={option.id}
              type="button"
              data-ink-item
              onClick={option.onClick}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px 0',
              }}
            >
              <div style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                background: 'var(--sk-p)',
                border: '0.5px solid var(--bd)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s',
              }}>
                {option.icon}
              </div>
              <span style={{ fontSize: 10, color: 'var(--ink-s)' }}>{option.label}</span>
            </button>
          ))}
        </div>

        {qrSrc ? (
          <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 11, color: 'var(--ink-s)' }}>{t('share.scanHint', language)}</span>
            <img src={qrSrc} alt="" width={168} height={168} style={{ borderRadius: 12, border: '0.5px solid var(--bd)' }} />
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleCopyText}
          style={{
            width: '100%',
            padding: '10px 0',
            marginTop: 14,
            borderRadius: 12,
            background: 'var(--sk-p)',
            border: '0.5px solid var(--bd)',
            fontSize: 12,
            color: 'var(--ink-m)',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          {language === 'en' ? 'Copy title + link' : '复制标题与链接'}
        </button>

        <button
          type="button"
          onClick={onClose}
          style={{
            width: '100%',
            padding: '12px 0',
            marginTop: 10,
            borderRadius: 12,
            background: 'var(--bg)',
            border: 'none',
            fontSize: 13,
            color: 'var(--ink-m)',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          {language === 'en' ? 'Cancel' : '取消'}
        </button>
      </div>
    </div>
  )
}
