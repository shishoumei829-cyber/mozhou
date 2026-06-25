import AMapLoader from '@amap/amap-jsapi-loader'
import axios from 'axios'
import { chatCompletion } from './aiProvider.js'
import {
  cacheEnrichedPOI,
  getCachedEnrichedEntry,
  ENRICH_CACHE_VERSION,
} from './offlineStorage.js'
import { getUserProfile } from './userProfile.js'
import { buildEnrichMessages, formatBriefForDisplay, getProfileFocusInstructions } from './contentBrief.js'
import { fetchPlaceDetail } from './placeDetail.js'

const AMAP_KEY = import.meta.env.VITE_AMAP_KEY

const SEARCH_TYPES = '风景名胜|文物古迹|公园广场|寺庙道观|博物馆|名人故居|古村古镇'

const cache = new Map()
const enrichMemory = new Map()

function getCacheKey(lat, lng) {
  return `${lat.toFixed(4)},${lng.toFixed(4)}`
}

function memEnrichKey(id, mode, profileKey) {
  return `${id}:${mode}:${ENRICH_CACHE_VERSION}:${profileKey}`
}

export function hasUsableAIKey() {
  if (import.meta.env.VITE_AI_USE_PROXY === 'true' || import.meta.env.DEV) {
    return true
  }
  const p = (import.meta.env.VITE_AI_PROVIDER || 'deepseek').toLowerCase()
  if (p === 'gemini') {
    const k = import.meta.env.VITE_GEMINI_API_KEY
    return !!(k && !k.includes('your_'))
  }
  const k = import.meta.env.VITE_DEEPSEEK_API_KEY
  return !!(k && !k.includes('your_'))
}

async function ensureAMap() {
  try {
    const AMap = await AMapLoader.load({
      key: AMAP_KEY,
      version: '2.0',
      plugins: ['AMap.PlaceSearch'],
    })
    return AMap
  } catch {
    return null
  }
}

const SEARCH_TIMEOUT_MS = 15000

function emptyPOIResult(failureReason) {
  return {
    pois: [],
    address: { city: '', district: '', formatted: '' },
    count: 0,
    failureReason,
  }
}

async function getAddress(lng, lat) {
  try {
    const resp = await axios.get('https://restapi.amap.com/v3/geocode/regeo', {
      params: {
        key: AMAP_KEY,
        location: `${lng},${lat}`,
        radius: 1000,
        extensions: 'base',
      },
    })
    if (resp.data.status === '1' && resp.data.regeocode) {
      const addr = resp.data.regeocode.addressComponent
      return {
        city: addr.city || addr.province || '',
        district: addr.district || '',
        formatted: resp.data.regeocode.formatted_address || '',
      }
    }
    return { city: '', district: '', formatted: '' }
  } catch {
    return { city: '', district: '', formatted: '' }
  }
}

export async function searchNearbyPOIs(position) {
  const key = getCacheKey(position.lat, position.lng)
  if (cache.has(key)) {
    const hit = cache.get(key)
    if (hit.count === 0 && hit.failureReason === undefined) {
      cache.delete(key)
    } else {
      return hit.failureReason !== undefined ? hit : { ...hit, failureReason: null }
    }
  }

  const AMap = await ensureAMap()
  if (!AMap) {
    const fb = emptyPOIResult('amap_script_failed')
    cache.set(key, fb)
    return fb
  }

  return new Promise((resolve) => {
    let settled = false
    let timer

    const finish = (payload) => {
      if (settled) return
      settled = true
      if (timer != null) clearTimeout(timer)
      cache.set(key, payload)
      resolve(payload)
    }

    timer = setTimeout(() => {
      finish(emptyPOIResult('network_timeout'))
    }, SEARCH_TIMEOUT_MS)

    try {
      const placeSearch = new AMap.PlaceSearch({
        type: SEARCH_TYPES,
        pageSize: 15,
        pageIndex: 1,
        extensions: 'base',
      })

      placeSearch.searchNearBy('', [position.lng, position.lat], 5000, async (status, result) => {
        const rawList = result?.poiList?.pois
        if (status !== 'complete' || !rawList?.length) {
          const reason = status === 'complete' ? 'no_results' : 'place_search_error'
          finish(emptyPOIResult(reason))
          return
        }

        const address = await getAddress(position.lng, position.lat).catch(() => ({
          city: '',
          district: '',
          formatted: '',
        }))

        const pois = rawList
          .filter((p) => p.name && p.location)
          .slice(0, 10)
          .map((p) => ({
            id: p.id || `poi-${Math.random().toString(36).slice(2)}`,
            name: p.name,
            lat: p.location.lat,
            lng: p.location.lng,
            address: p.address || '',
            type: p.type || '',
            tel: p.tel || '',
          }))

        if (!pois.length) {
          finish(emptyPOIResult('no_results'))
          return
        }

        finish({
          pois,
          address,
          count: pois.length,
          failureReason: null,
        })
      })
    } catch {
      finish(emptyPOIResult('place_search_throw'))
    }
  })
}

/** 详情页「相关景点」 */
export async function searchRelatedPOIs(poi, limit = 5) {
  if (!poi?.lat || !poi?.lng) return []
  const res = await searchNearbyPOIs({ lat: poi.lat, lng: poi.lng })
  return (res.pois || [])
    .filter((p) => String(p.id) !== String(poi.id))
    .slice(0, limit)
}

function parseAIJson(text) {
  const cleaned = String(text).replace(/^```json\s*/, '').replace(/\s*```$/, '').trim()
  try {
    return JSON.parse(cleaned)
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) return JSON.parse(match[0])
    throw new Error('INVALID_JSON')
  }
}

function buildResult(parsed, poi, language = 'zh', profile = null) {
  const fb = generateFallbackContent(poi, language, profile)
  const brief = formatBriefForDisplay(parsed, poi, language)
  const tags = brief.tags.length ? brief.tags : fb.tags
  return {
    ...brief,
    era: brief.era || fb.era,
    year: brief.year || fb.year,
    tip: brief.tip || fb.tip,
    desc: brief.desc || fb.desc,
    headline: brief.headline || fb.headline,
    tags,
    category: tags.slice(0, 2).join(' · ') || fb.category,
    location: poi.address || '',
    _enriched: true,
  }
}

async function callEnrichAPI(poi, mode, profile, language) {
  const isDetailed = mode === 'detailed'
  const placeDetail = await fetchPlaceDetail(poi.id).catch(() => null)
  const messages = buildEnrichMessages(poi, mode, profile, language, placeDetail)
  const raw = await chatCompletion(messages, {
    max_tokens: isDetailed ? 560 : 360,
    temperature: isDetailed ? 0.68 : 0.55,
  })
  const parsed = parseAIJson(raw)
  return buildResult(parsed, poi, language, profile)
}

export async function enrichPOI(poi, options = {}) {
  const mode = options.mode === 'detailed' ? 'detailed' : 'short'
  const language = options.language || 'zh'
  const profile = options.profile || getUserProfile()
  const { profileKey } = getProfileFocusInstructions(profile, language)
  const id = String(poi.id || poi.name)

  const mk = memEnrichKey(id, mode, profileKey)
  if (enrichMemory.has(mk)) {
    return enrichMemory.get(mk)
  }

  const entry = getCachedEnrichedEntry(id, profileKey)
  if (entry?.data?._enriched) {
    if (mode === 'short') {
      const out = { ...entry.data, _detailEnriched: !!entry.detailEnriched }
      enrichMemory.set(mk, out)
      return out
    }
    if (mode === 'detailed' && entry.detailEnriched) {
      const out = { ...entry.data, _detailEnriched: true }
      enrichMemory.set(mk, out)
      return out
    }
  }

  if (!hasUsableAIKey()) {
    const fb = generateFallbackContent(poi, language, profile)
    cacheEnrichedPOI(id, fb, { detailEnriched: false, profileKey })
    const out = { ...fb, _detailEnriched: false }
    enrichMemory.set(mk, out)
    return out
  }

  try {
    const mergedBase = entry?.data?._enriched ? entry.data : null

    if (mode === 'short') {
      const result = await callEnrichAPI(poi, 'short', profile, language)
      cacheEnrichedPOI(id, result, { detailEnriched: false, profileKey })
      const out = { ...result, _detailEnriched: false }
      enrichMemory.set(memEnrichKey(id, 'short', profileKey), out)
      return out
    }

    const detailed = await callEnrichAPI(poi, 'detailed', profile, language)
    const merged = mergedBase
      ? {
          ...mergedBase,
          ...detailed,
          desc: detailed.desc || mergedBase.desc,
          era: detailed.era || mergedBase.era,
          tip: detailed.tip || mergedBase.tip,
          year: detailed.year || mergedBase.year,
          tags: detailed.tags?.length ? detailed.tags : mergedBase.tags,
          category: detailed.category || mergedBase.category,
        }
      : detailed

    cacheEnrichedPOI(id, merged, { detailEnriched: true, profileKey })
    const out = { ...merged, _detailEnriched: true }
    enrichMemory.set(memEnrichKey(id, 'detailed', profileKey), out)
    enrichMemory.set(memEnrichKey(id, 'short', profileKey), { ...merged, _detailEnriched: true })
    return out
  } catch (e) {
    console.warn('AI enrich failed for:', poi.name, e)
    const fallback = generateFallbackContent(poi, language, profile)
    cacheEnrichedPOI(id, fallback, { detailEnriched: false, profileKey })
    const out = { ...fallback, _detailEnriched: false, _aiFailed: true }
    enrichMemory.set(mk, out)
    return out
  }
}

export function clearEnrichCaches() {
  enrichMemory.clear()
}

function generateFallbackContent(poi, language = 'zh', profile = null) {
  const isEn = language === 'en'
  const goal = profile?.goal || 'learn'
  const headline = poi.name
  const goalHint = {
    learn: isEn ? 'What to notice first' : '先看什么',
    navigate: isEn ? 'Visit basics' : '到达与游览',
    checkin: isEn ? 'Shareable highlight' : '打卡亮点',
    plan: isEn ? 'Time & combo tips' : '时长与串联',
    photo: isEn ? 'Photo angles' : '取景建议',
  }[goal] || (isEn ? 'Overview' : '概览')

  const desc = isEn
    ? `${poi.name} — AI brief unavailable (${goalHint}). Check network or API.`
    : `${poi.name} — 暂无 AI 简报（${goalHint}），请检查网络或 API 配置。`

  const bullets = isEn
    ? [`Goal: ${goal}`, poi.address || 'Address unknown', 'On-site hours may vary']
    : [`目的：${goal}`, poi.address || '地址未知', '开放时间以现场为准']

  return {
    headline,
    bullets,
    hook: isEn ? `Tailored for: ${goal}` : `按「${goalHint}」生成`,
    era: '',
    desc,
    tags: isEn ? ['Culture'] : ['文化'],
    year: '',
    tip: isEn ? 'Verify opening hours on site.' : '开放时间请以现场公示为准。',
    category: poi.type || (isEn ? 'Attraction' : '景点'),
    location: poi.address || '',
    _enriched: false,
    _aiUnavailable: true,
  }
}

export function clearPOICache() {
  cache.clear()
  enrichMemory.clear()
}
