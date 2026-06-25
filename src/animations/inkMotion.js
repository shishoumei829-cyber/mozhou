import gsap from 'gsap'

gsap.defaults({ ease: 'power2.out', duration: 0.55 })

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** 页面进入：错落浮现 */
export function inkPageEnter(root, { stagger = 0.07 } = {}) {
  if (!root || prefersReducedMotion()) return () => {}
  const ctx = gsap.context(() => {
    const items = root.querySelectorAll('[data-ink-item], .ink-rise, .ink-stagger')
    if (items.length) {
      gsap.from(items, {
        autoAlpha: 0,
        y: 20,
        duration: 0.58,
        stagger,
        ease: 'power2.out',
      })
    } else {
      gsap.from(root, { autoAlpha: 0, y: 12, duration: 0.45 })
    }
  }, root)
  return () => ctx.revert()
}

/** 探索主按钮呼吸 */
export function inkBlobPulse(el, active) {
  if (!el || prefersReducedMotion()) return
  gsap.killTweensOf(el)
  if (active) {
    gsap.to(el, {
      scale: 1.05,
      duration: 2.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    })
  } else {
    gsap.to(el, { scale: 1, duration: 0.35 })
  }
}

/** 列表增量（附近回响、排行） */
export function inkListStagger(container, itemSelector = '[data-ink-item], .explore-echo-card, .discover-rank-article') {
  if (!container || prefersReducedMotion()) return () => {}
  const items = container.querySelectorAll(itemSelector)
  if (!items.length) return () => {}
  const ctx = gsap.context(() => {
    gsap.from(items, {
      autoAlpha: 0,
      x: -14,
      duration: 0.48,
      stagger: 0.06,
      ease: 'power2.out',
    })
  }, container)
  return () => ctx.revert()
}

/** 底栏图标弹入 */
export function inkNavPop(nav) {
  if (!nav || prefersReducedMotion()) return () => {}
  const tabs = nav.querySelectorAll('.ink-nav-tab')
  const ctx = gsap.context(() => {
    gsap.from(tabs, {
      autoAlpha: 0,
      y: 14,
      stagger: 0.09,
      duration: 0.42,
      ease: 'back.out(1.6)',
    })
  }, nav)
  return () => ctx.revert()
}

/** 点击反馈 */
export function inkTap(el) {
  if (!el || prefersReducedMotion()) return
  gsap.fromTo(el, { scale: 0.94 }, { scale: 1, duration: 0.32, ease: 'back.out(2.2)' })
}

/** 详情要点逐条 */
export function inkDetailBullets(listEl) {
  if (!listEl || prefersReducedMotion()) return () => {}
  const items = listEl.querySelectorAll('li')
  if (!items.length) return () => {}
  const ctx = gsap.context(() => {
    gsap.from(items, {
      autoAlpha: 0,
      x: 10,
      stagger: 0.07,
      duration: 0.44,
      ease: 'power2.out',
    })
  }, listEl)
  return () => ctx.revert()
}

/** 详情头图轻缩放 */
export function inkDetailHero(heroEl) {
  if (!heroEl || prefersReducedMotion()) return () => {}
  const ctx = gsap.context(() => {
    gsap.from(heroEl, {
      scale: 1.06,
      autoAlpha: 0,
      duration: 0.72,
      ease: 'power3.out',
    })
  }, heroEl)
  return () => ctx.revert()
}

/** 弹层/抽屉：遮罩 + 面板上浮 + 子项错落 */
export function inkOverlayEnter(root) {
  if (!root || prefersReducedMotion()) return () => {}
  const ctx = gsap.context(() => {
    const panel = root.querySelector('[data-ink-panel]')
    gsap.from(root, { autoAlpha: 0, duration: 0.26, ease: 'power2.out' })
    if (panel) {
      gsap.from(panel, {
        y: 28,
        autoAlpha: 0,
        duration: 0.5,
        ease: 'power3.out',
        delay: 0.03,
      })
    }
    const items = root.querySelectorAll('[data-ink-item]')
    if (items.length) {
      gsap.from(items, {
        autoAlpha: 0,
        y: 14,
        stagger: 0.06,
        duration: 0.44,
        delay: 0.1,
        ease: 'power2.out',
      })
    }
  }, root)
  return () => ctx.revert()
}

/** 启动页：小舟 + 品牌名 */
export function inkLaunchEnter(root) {
  if (!root || prefersReducedMotion()) return () => {}
  const ctx = gsap.context(() => {
    const boat = root.querySelector('.launch-ink-boat')
    const brand = root.querySelector('.launch-ink-brand')
    const skip = root.querySelector('.launch-ink-skip')
    const mists = root.querySelectorAll('.launch-ink-mist')
    if (mists.length) {
      gsap.from(mists, { autoAlpha: 0, duration: 0.8, stagger: 0.12, ease: 'sine.out' })
    }
    if (boat) {
      gsap.from(boat, {
        y: 18,
        autoAlpha: 0,
        duration: 0.72,
        ease: 'power3.out',
      })
      gsap.to(boat, {
        y: -4,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.72,
      })
    }
    if (brand) {
      gsap.from(brand, { autoAlpha: 0, y: 10, duration: 0.55, delay: 0.2, ease: 'power2.out' })
    }
    if (skip) {
      gsap.from(skip, { autoAlpha: 0, duration: 0.45, delay: 0.45, ease: 'power1.out' })
    }
  }, root)
  return () => ctx.revert()
}
