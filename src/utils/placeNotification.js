/** 到达/附近提醒：在已授权且用户开启时使用系统通知 */
export function notifyPlaceIfEnabled(poi, kind, language, enabled) {
  if (!enabled || !poi?.name) return
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return

  const title =
    kind === 'arrived'
      ? language === 'en'
        ? `Arrived: ${poi.name}`
        : `已到达 · ${poi.name}`
      : language === 'en'
        ? `Nearby: ${poi.name}`
        : `附近 · ${poi.name}`

  const body =
    poi.headline ||
    poi.desc?.slice(0, 80) ||
    (language === 'en' ? 'Tap to view your brief' : '点击查看时空简报')

  try {
    const n = new Notification(title, {
      body,
      tag: `tw-poi-${poi.id}`,
      silent: false,
    })
    n.onclick = () => {
      window.focus?.()
      n.close()
    }
  } catch {
    /* ignore */
  }
}
