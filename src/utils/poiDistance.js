import { calcDistance, formatDistanceMeters } from './geo.js'

/**
 * 为 POI 附加距离字段；根据定位模式生成正确文案（避免「选城模式」仍显示「距您」）。
 */
export function enrichPoiDistances(pois, anchor, context = {}) {
  const { locationMode = 'gps', cityName = '', language = 'zh' } = context
  if (!anchor?.lat || !anchor?.lng || !Array.isArray(pois)) return pois

  return pois.map((poi) => {
    if (poi.lat == null || poi.lng == null) return poi
    const meters = calcDistance(anchor.lat, anchor.lng, poi.lat, poi.lng)
    const rounded = Math.round(meters)
    const distance = formatDistanceMeters(meters)
    const distanceLabel = formatDistanceLabel({
      distance,
      locationMode,
      cityName,
      language,
    })
    return {
      ...poi,
      _distanceMeters: rounded,
      _distance: distance,
      _distanceLabel: distanceLabel,
      _distanceMode: locationMode,
    }
  })
}

export function formatDistanceLabel({ distance, locationMode, cityName, language = 'zh' }) {
  if (!distance || distance === '--') return ''
  const isEn = language === 'en'
  if (locationMode === 'city' && cityName) {
    return isEn
      ? `~${distance} from ${cityName} center`
      : `距${cityName}市中心约 ${distance}`
  }
  if (locationMode === 'demo') {
    return isEn ? `Demo area · ~${distance}` : `演示位置 · 约 ${distance}`
  }
  return isEn ? `~${distance} from you` : `距您约 ${distance}`
}

/** 是否允许「附近自动弹窗 / 停留打卡」（仅真实 GPS） */
export function allowsProximityAlerts(locationMode, pickedCityId) {
  if (pickedCityId) return false
  return locationMode === 'gps'
}
