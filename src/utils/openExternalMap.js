/** 调起系统地图 / 高德网页导航（比仅应用内画线更符合用户预期） */
export function openExternalMapNavigation(poi, language = 'zh') {
  if (!poi?.lat || !poi?.lng) return false
  const name = encodeURIComponent(poi.name || '')
  const lat = poi.lat
  const lng = poi.lng

  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent)
  const isAndroid = /Android/i.test(navigator.userAgent)

  let url
  if (isIOS) {
    url = `https://maps.apple.com/?daddr=${lat},${lng}&dirflg=w`
  } else if (isAndroid) {
    url = `androidamap://route?sourceApplication=MoZhou&dlat=${lat}&dlon=${lng}&dname=${name}&dev=0&t=2`
  } else {
    url = `https://uri.amap.com/navigation?to=${lng},${lat},${name}&mode=walk&coordinate=gaode`
  }

  try {
    window.open(url, '_blank', 'noopener,noreferrer')
    return true
  } catch {
    return false
  }
}

/** 打开优化路线中的第一站（多站完整路线需在高德 App 内添加途经点） */
export function openRouteFirstStop(pois, language = 'zh') {
  const first = pois?.find((p) => p?.lat && p?.lng)
  if (!first) return false
  return openExternalMapNavigation(first, language)
}
