/** 城市口吻注入 AI 简报（先深耕北海） */
export const CITY_VOICES = {
  beihai: {
    zh: `你在广西北海给步行的人写短讯。可自然联想：骑楼老街、侨港渔港、银滩、涠洲岛（仅当景点相关）、南珠、疍家、中越建交、海腥与榕树气、晚风里的摩托声。禁止写成放之四海而皆准的「历史文化底蕴深厚」「值得一游」。`,
    en: `You write for someone walking in Beihai, Guangxi. Port town, Qilou arcades, Silver Beach, fishing harbor, pearl culture—not generic China tourism copy.`,
  },
}

export function detectCityVoiceKey(poi, addressOrDetail = null) {
  const addr = typeof addressOrDetail === 'object' ? addressOrDetail : null
  const blob = [
    poi?.address,
    poi?.name,
    addr?.city,
    addr?.district,
    addr?.formatted,
  ]
    .filter(Boolean)
    .join(' ')
  if (/北海|涠洲|侨港|银滩|冠头岭|合浦/.test(blob)) return 'beihai'
  return null
}

export function getCityVoiceLine(poi, language = 'zh', addressOrDetail = null) {
  const key = detectCityVoiceKey(poi, addressOrDetail)
  if (!key) return ''
  const v = CITY_VOICES[key]
  return language === 'en' ? v.en : v.zh
}
