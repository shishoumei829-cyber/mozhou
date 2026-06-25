import React from 'react'
import { t } from '../services/i18n.js'
import { useInkOverlayMotion } from '../hooks/useInkOverlayMotion.js'

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  language,
  onConfirm,
  onCancel,
  danger = false,
}) {
  const rootRef = useInkOverlayMotion(open, [title, message])

  if (!open) return null

  return (
    <div className="confirm-backdrop" ref={rootRef} role="presentation" onClick={onCancel}>
      <div
        className="confirm-card"
        data-ink-panel
        role="alertdialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="confirm-title" data-ink-item>{title}</h3>
        <p className="confirm-message" data-ink-item>{message}</p>
        <div className="confirm-actions" data-ink-item>
          <button type="button" className="confirm-btn cancel" onClick={onCancel}>
            {cancelLabel || t('common.cancel', language)}
          </button>
          <button
            type="button"
            className={`confirm-btn confirm ${danger ? 'danger' : ''}`}
            onClick={onConfirm}
          >
            {confirmLabel || t('common.confirm', language)}
          </button>
        </div>
      </div>
    </div>
  )
}
