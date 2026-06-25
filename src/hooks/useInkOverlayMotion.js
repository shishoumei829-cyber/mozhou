import { useLayoutEffect, useRef } from 'react'
import { inkOverlayEnter } from '../animations/inkMotion.js'

/**
 * 弹层打开时 GSAP 进入（配合 data-ink-panel / data-ink-item）
 * @param {boolean} open
 * @param {unknown[]} deps
 */
export function useInkOverlayMotion(open, deps = []) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (!open || !ref.current) return undefined
    return inkOverlayEnter(ref.current)
  }, [open, ...deps])
  return ref
}
