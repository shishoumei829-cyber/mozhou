import { calcDistance } from '../utils/geo.js'

/** 预设城市（用于发现页搜索与探索定位） */
export const CITY_PRESETS = [
  { id: 'beihai', nameZh: '北海', nameEn: 'Beihai', lat: 21.481254, lng: 109.120827 },
  { id: 'beijing', nameZh: '北京', nameEn: 'Beijing', lat: 39.90923, lng: 116.397428 },
  { id: 'shanghai', nameZh: '上海', nameEn: 'Shanghai', lat: 31.23037, lng: 121.4737 },
  { id: 'guangzhou', nameZh: '广州', nameEn: 'Guangzhou', lat: 23.12911, lng: 113.264385 },
  { id: 'shenzhen', nameZh: '深圳', nameEn: 'Shenzhen', lat: 22.543099, lng: 114.057868 },
  { id: 'chengdu', nameZh: '成都', nameEn: 'Chengdu', lat: 30.572815, lng: 104.066803 },
  { id: 'wuhan', nameZh: '武汉', nameEn: 'Wuhan', lat: 30.592849, lng: 114.305539 },
  { id: 'chongqing', nameZh: '重庆', nameEn: 'Chongqing', lat: 29.56301, lng: 106.551556 },
  { id: 'xian', nameZh: '西安', nameEn: "Xi'an", lat: 34.341568, lng: 108.940174 },
  { id: 'hangzhou', nameZh: '杭州', nameEn: 'Hangzhou', lat: 30.274084, lng: 120.15507 },
  { id: 'nanjing', nameZh: '南京', nameEn: 'Nanjing', lat: 32.060255, lng: 118.796877 },
  { id: 'suzhou', nameZh: '苏州', nameEn: 'Suzhou', lat: 31.298886, lng: 120.585316 },
]

export function cityDisplayName(city, language) {
  if (!city) return ''
  return language === 'en' ? city.nameEn : city.nameZh
}

/** 高亮与当前 GPS 最接近的预设城市 */
export function nearestPresetCityId(lat, lng, maxMeters = 45000) {
  let bestId = null
  let bestD = Infinity
  for (const c of CITY_PRESETS) {
    const d = calcDistance(lat, lng, c.lat, c.lng)
    if (d < bestD) {
      bestD = d
      bestId = c.id
    }
  }
  return bestD <= maxMeters ? bestId : null
}

export function filterCities(query) {
  const q = (query || '').trim().toLowerCase()
  if (!q) return CITY_PRESETS
  return CITY_PRESETS.filter((c) => {
    const zh = c.nameZh.toLowerCase()
    const en = c.nameEn.toLowerCase()
    const aliases = [c.nameZh.replace(/市$/, ''), c.nameEn].map((s) => s.toLowerCase())
    return (
      zh.includes(q) ||
      en.includes(q) ||
      c.id.includes(q) ||
      aliases.some((a) => a.includes(q) || q.includes(a))
    )
  })
}

/** 根据搜索词解析预览/选中的城市（供发现页排行与下拉） */
export function resolveCityFromQuery(query, cities = CITY_PRESETS) {
  const q = (query || '').trim().toLowerCase()
  if (!q) {
    return { matches: cities, cityId: null, hasQuery: false }
  }
  const matches = filterCities(q)
  if (!matches.length) {
    return { matches: [], cityId: null, hasQuery: true, noMatch: true }
  }
  const exact = matches.find(
    (c) =>
      c.nameZh.toLowerCase() === q ||
      c.nameZh.replace(/市$/, '').toLowerCase() === q ||
      c.nameEn.toLowerCase() === q ||
      c.id === q
  )
  const cityId = exact?.id ?? (matches.length === 1 ? matches[0].id : matches[0].id)
  return {
    matches,
    cityId,
    hasQuery: true,
    noMatch: false,
    ambiguous: !exact && matches.length > 1,
  }
}

export function listSupportedCityNames(language = 'zh') {
  return CITY_PRESETS.map((c) => (language === 'en' ? c.nameEn : c.nameZh)).join(language === 'en' ? ', ' : '、')
}

/** 从高德逆地理 city 字段匹配预设城市 */
export function matchCityFromAddress(address) {
  const raw = (address?.city || address?.province || '').replace(/市|省/g, '').trim()
  if (!raw) return null
  const hit = CITY_PRESETS.find(
    (c) => raw.includes(c.nameZh) || c.nameZh.includes(raw) || raw.toLowerCase().includes(c.nameEn.toLowerCase())
  )
  return hit?.id ?? null
}

/** 将当前关注城市排在城市 chip 列表最前 */
export function sortCitiesWithFocus(cities, focusId) {
  if (!focusId || !cities?.length) return cities
  const idx = cities.findIndex((c) => c.id === focusId)
  if (idx <= 0) return cities
  const next = [...cities]
  const [item] = next.splice(idx, 1)
  next.unshift(item)
  return next
}
