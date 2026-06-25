const UNSPLASH_ACCESS_KEY = import.meta.env.VITE_UNSPLASH_KEY
const UNSPLASH_API_URL = 'https://api.unsplash.com/search/photos'

const imageCache = new Map()

export async function searchPOIImage(keyword, locale = 'zh', cityHint = '') {
  if (!UNSPLASH_ACCESS_KEY) {
    return getDefaultImage(keyword)
  }

  const cacheKey = `${keyword}-${locale}-${cityHint || ''}`
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey)
  }

  try {
    const searchQuery = translateToEnglish(keyword, cityHint)
    const response = await fetch(
      `${UNSPLASH_API_URL}?query=${encodeURIComponent(searchQuery)}&per_page=1&orientation=landscape`,
      {
        headers: {
          'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`,
        },
      }
    )

    if (!response.ok) {
      return getDefaultImage(keyword)
    }

    const data = await response.json()
    if (data.results && data.results.length > 0) {
      const photo = data.results[0]
      const result = {
        url: photo.urls.small,
        fullUrl: photo.urls.regular,
        thumb: photo.urls.thumb,
        alt: photo.alt_description || keyword,
        author: photo.user.name,
        authorUrl: photo.user.links.html,
      }
      imageCache.set(cacheKey, result)
      return result
    }

    return getDefaultImage(keyword)
  } catch (error) {
    console.warn('Unsplash search error:', error)
    return getDefaultImage(keyword)
  }
}

function translateToEnglish(keyword, cityHint = '') {
  const translations = {
    '故宫': 'Forbidden City Beijing',
    '长城': 'Great Wall China',
    '西湖': 'West Lake Hangzhou',
    '兵马俑': 'Terracotta Warriors Xi\'an',
    '颐和园': 'Summer Palace Beijing',
    '天坛': 'Temple of Heaven Beijing',
    '苏州园林': 'Suzhou Garden',
    '丽江古城': 'Lijiang Old Town',
    '黄山': 'Huangshan Mountain',
    '张家界': 'Zhangjiajie',
    '九寨沟': 'Jiuzhaigou Valley',
    '布达拉宫': 'Potala Palace Lhasa',
    '敦煌莫高窟': 'Mogao Caves Dunhuang',
    '龙门石窟': 'Longmen Grottoes',
    '云冈石窟': 'Yungang Grottoes',
    '秦始皇陵': 'Mausoleum First Emperor',
    '圆明园': 'Old Summer Palace',
    '拙政园': 'Humble Administrator Garden',
    '留园': 'Lingering Garden',
    '西湖': 'West Lake',
    '洱海': 'Erhai Lake Lijiang',
    '丽江': 'Lijiang Ancient Town',
    '大理': 'Dali Yunnan',
    '桂林': 'Guilin Landscape',
    '三亚': 'Sanya Beach',
    '鼓浪屿': 'Gulangyu Island Xiamen',
    '乌镇': 'Wuzhen Water Town',
    '周庄': 'Zhouzhuang Water Town',
    '凤凰古城': 'Fenghuang Ancient Town',
  }

  const mapped = translations[keyword]
  if (mapped) return mapped
  if (cityHint && keyword) return `${keyword} ${cityHint} China landmark`.trim()
  return keyword
}

function getDefaultImage(keyword) {
  const defaultImages = [
    'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400',
    'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=400',
    'https://images.unsplash.com/photo-1548013146-72479768bada?w=400',
    'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=400',
  ]
  const index = Math.abs(hashCode(keyword)) % defaultImages.length
  return {
    url: defaultImages[index],
    fullUrl: defaultImages[index],
    thumb: defaultImages[index],
    alt: keyword,
    author: 'Unsplash',
    authorUrl: 'https://unsplash.com',
  }
}

function hashCode(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return hash
}

export function clearImageCache() {
  imageCache.clear()
}