import { useRegisterSW } from 'virtual:pwa-register/react'

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
  })

  if (!needRefresh) return null

  return (
    <div
      role="status"
      style={{
        position: 'fixed',
        bottom: 92,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10002,
        maxWidth: 360,
        width: 'calc(100% - 32px)',
        padding: '12px 14px',
        borderRadius: 14,
        background: 'rgba(255,255,255,0.96)',
        border: '0.5px solid rgba(196,145,154,0.35)',
        boxShadow: '0 8px 28px rgba(0,0,0,0.12)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <span style={{ fontSize: 12, color: 'var(--ink-m)', flex: 1 }}>
        发现新版本，点击刷新以获取最新体验
      </span>
      <button
        type="button"
        aria-label="刷新页面以应用更新"
        onClick={() => updateServiceWorker(true)}
        style={{
          flexShrink: 0,
          padding: '8px 14px',
          borderRadius: 10,
          border: 'none',
          background: 'var(--sk)',
          color: '#fff',
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        刷新
      </button>
      <button
        type="button"
        aria-label="稍后更新"
        onClick={() => setNeedRefresh(false)}
        style={{
          flexShrink: 0,
          padding: '8px 10px',
          borderRadius: 10,
          border: 'none',
          background: 'transparent',
          color: 'var(--ink-s)',
          fontSize: 11,
          cursor: 'pointer',
        }}
      >
        稍后
      </button>
    </div>
  )
}
