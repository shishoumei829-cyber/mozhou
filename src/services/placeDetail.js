import axios from 'axios'

const AMAP_KEY = import.meta.env.VITE_AMAP_KEY

/** 高德 POI 详情，供 AI 简报参考（减少凭空编造） */
export async function fetchPlaceDetail(poiId) {
  if (!poiId || !AMAP_KEY || AMAP_KEY.includes('your_')) return null

  try {
    const resp = await axios.get('https://restapi.amap.com/v3/place/detail', {
      params: { key: AMAP_KEY, id: poiId },
      timeout: 12000,
    })
    if (resp.data?.status !== '1' || !resp.data?.pois?.length) return null
    const p = resp.data.pois[0]
    const biz = p.biz_ext || {}
    const parts = [p.type, p.tag, p.address, biz.open_time, biz.rating ? `rating ${biz.rating}` : '']
      .filter(Boolean)
      .join(' · ')

    return {
      name: p.name || '',
      address: p.address || '',
      type: p.type || '',
      tel: p.tel || '',
      tag: p.tag || '',
      opentime: biz.open_time || p.opentime || '',
      rating: biz.rating || '',
      intro: parts.slice(0, 500),
    }
  } catch {
    return null
  }
}
