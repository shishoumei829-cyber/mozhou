import { CITY_PRESETS } from '../constants/cities.js'

function looksLikeStreet(str) {
  if (!str || typeof str !== 'string') return false
  return str.length > 10 && /[路街道巷弄号\d]/.test(str)
}

/** 从 POI 提取城市名（不含街道级详细地址） */
export function poiCityLabel(poi) {
  if (!poi) return '—'

  if (poi.city && !looksLikeStreet(poi.city)) {
    const c = String(poi.city).trim()
    return c.endsWith('市') ? c : c
  }

  const haystack = [poi.address, poi.location, poi.city].filter(Boolean).join(' ')
  if (haystack) {
    for (const preset of CITY_PRESETS) {
      if (haystack.includes(preset.nameZh)) return preset.nameZh
    }
    const m = haystack.match(/([\u4e00-\u9fa5]{2,6}市)/)
    if (m) return m[1]
  }

  return '—'
}

export function poiSummaryText(poi, maxLen = 72) {
  const text = poi?.headline || poi?.desc || poi?.category || ''
  return text ? String(text).slice(0, maxLen) : '—'
}

export function groupVisitedByCity(visitedItems) {
  const map = new Map()
  visitedItems.forEach((poi) => {
    const city = poiCityLabel(poi)
    if (!map.has(city)) map.set(city, [])
    map.get(city).push(poi)
  })
  return [...map.entries()]
    .filter(([city]) => city !== '—')
    .map(([city, pois]) => ({
      city,
      pois: pois.sort(
        (a, b) => new Date(b.visitedAt || 0) - new Date(a.visitedAt || 0)
      ),
      latestAt: pois.reduce((max, p) => {
        const t = p.visitedAt ? new Date(p.visitedAt).getTime() : 0
        return t > max ? t : max
      }, 0),
    }))
    .sort((a, b) => b.latestAt - a.latestAt)
}

export function primaryCityFromVisits(visitedItems) {
  const groups = groupVisitedByCity(visitedItems)
  if (!groups.length) return null
  return groups[0].city
}

export function formatVisitDate(dateStr, language = 'zh') {
  if (!dateStr) return ''
  const date = dateStr instanceof Date ? dateStr : new Date(dateStr)
  if (Number.isNaN(date.getTime())) return ''
  if (language === 'en') {
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

export function citySealChar(city) {
  if (!city || city === '—') return '印'
  return city.replace(/[省市区县]/g, '').charAt(0) || '印'
}

export function formatPoiNameList(pois, language = 'zh', max = 4) {
  if (!pois?.length) return '—'
  const names = pois.slice(0, max).map((p) => p.name).filter(Boolean)
  if (!names.length) return '—'
  const joined = names.join(' · ')
  if (pois.length > max) {
    return language === 'en'
      ? `${joined} · +${pois.length - max} more`
      : `${joined} · 等${pois.length - max}处`
  }
  return joined
}
