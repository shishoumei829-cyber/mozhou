import { useState, useRef, useCallback } from 'react'
import { t } from '../services/i18n.js'

export default function PullToRefresh({
  onRefresh,
  children,
  disabled = false,
  language = 'zh',
  /** 为 true 时根容器不拦截指针事件（子元素仍可设 pointer-events:auto），用于全屏地图穿透触摸 */
  pointerThrough = false,
}) {
  const [pullDistance, setPullDistance] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const containerRef = useRef(null)
  const startYRef = useRef(0)
  const isDraggingRef = useRef(false)

  const threshold = 80

  const handleTouchStart = useCallback((e) => {
    if (disabled || isRefreshing) return
    const scrollTop = containerRef.current?.scrollTop || 0
    if (scrollTop > 0) return

    startYRef.current = e.touches[0].clientY
    isDraggingRef.current = true
  }, [disabled, isRefreshing])

  const handleTouchMove = useCallback((e) => {
    if (!isDraggingRef.current || disabled || isRefreshing) return
    const scrollTop = containerRef.current?.scrollTop || 0
    if (scrollTop > 0) {
      isDraggingRef.current = false
      setPullDistance(0)
      return
    }

    const currentY = e.touches[0].clientY
    const diff = currentY - startYRef.current

    if (diff > 0) {
      e.preventDefault()
      setPullDistance(Math.min(diff * 0.5, 120))
    }
  }, [disabled, isRefreshing])

  const handleTouchEnd = useCallback(async () => {
    if (!isDraggingRef.current || disabled || isRefreshing) return
    isDraggingRef.current = false

    if (pullDistance >= threshold) {
      setIsRefreshing(true)
      try {
        await onRefresh?.()
      } catch (error) {
        console.error('Refresh error:', error)
      }
      setIsRefreshing(false)
    }
    setPullDistance(0)
  }, [pullDistance, onRefresh, disabled, isRefreshing])

  const progress = Math.min(pullDistance / threshold, 1)
  const showIndicator = pullDistance > 10 || isRefreshing

  const rootPointer = pointerThrough ? 'none' : 'auto'

  return (
    <div
      ref={containerRef}
      style={{
        height: '100%',
        overflow: 'auto',
        position: 'relative',
        pointerEvents: rootPointer,
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {showIndicator && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          paddingTop: 12,
          paddingBottom: 8,
          zIndex: 10,
          pointerEvents: 'none',
          transition: pullDistance === 0 ? 'opacity 0.3s' : 'none',
          opacity: pullDistance === 0 && !isRefreshing ? 0 : 1,
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 20,
            background: 'rgba(255,255,255,0.95)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            border: '0.5px solid var(--bd)',
          }}>
            {isRefreshing ? (
              <>
                <div style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  border: '1.5px solid var(--bd-m)',
                  borderTopColor: 'var(--sk)',
                  animation: 'spin 0.8s linear infinite',
                }}/>
                <span style={{ fontSize: 11, color: 'var(--ink-s)' }}>{t('pull.refreshing', language)}</span>
              </>
            ) : (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--sk-m)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    transform: `rotate(${progress * 180}deg)`,
                    transition: 'transform 0.1s',
                  }}
                >
                  <polyline points="1 4 1 10 7 10"/>
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
                </svg>
                <span style={{ fontSize: 11, color: 'var(--ink-s)' }}>
                  {progress >= 1 ? t('pull.release', language) : t('pull.pullHint', language)}
                </span>
              </>
            )}
          </div>
        </div>
      )}
      <div style={{
        transform: `translateY(${isRefreshing ? 40 : pullDistance > 0 ? pullDistance * 0.3 : 0}px)`,
        transition: pullDistance === 0 ? 'transform 0.3s ease' : 'none',
        minHeight: '100%',
        pointerEvents: pointerThrough ? 'none' : 'auto',
      }}>
        {children}
      </div>
    </div>
  )
}