import { useLayoutEffect, useRef } from 'react'
import { inkPageEnter } from '../animations/inkMotion.js'

/**
 * 页面挂载时 GSAP 错落进入（配合 data-ink-item / ink-rise）
 * @param {unknown[]} deps 路由或 key 变化时重播
 */
export function useInkPageMotion(deps = []) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    if (!ref.current) return undefined
    return inkPageEnter(ref.current)
  }, deps)
  return ref
}
