import { profileCacheKey } from '../constants/userProfile.js'
import { getCityVoiceLine } from '../constants/cityVoice.js'

const BANNED_ZH = [
  '历史文化底蕴深厚',
  '值得一游',
  '不容错过',
  '闻名遐迩',
  '尽收眼底',
  '流连忘返',
  '独具特色',
  '美不胜收',
  '网红打卡',
  '非常推荐',
  '综上所述',
  '总之',
  '作为…的重要组成部分',
]

const BANNED_EN = [
  'rich history',
  'worth a visit',
  'must-see',
  'not to be missed',
  'stunning views',
  'unique charm',
  'Instagram-worthy',
  'highly recommend',
  'in conclusion',
]

const GOAL_FOCUS_ZH = {
  learn: '读者要 30 秒内搞懂：这是什么、为什么现在站在这里有意义。先给判断，再给证据。',
  navigate: '读者要能找到、能停留：入口方位感、建议停留时长、是否需要预约/潮汐，少讲朝代长卷。',
  checkin: '读者要一条能发圈/发笔记的钩子：具体画面 + 最佳时段，不要 slogan。',
  plan: '读者要排行程：建议时长、和相邻 1～2 个点怎么串、步行是否友好。',
  photo: '读者要出片：机位方向、光线/季节、怎样避开人群，一条一个可执行点。',
}

const GOAL_FOCUS_EN = {
  learn: 'Reader needs a verdict in 30s: what this is and why it matters here—not a lecture.',
  navigate: 'Practical visit info: where to enter, how long, booking/tides—minimal dynasty essays.',
  checkin: 'One shareable hook: a concrete scene + best time—not a slogan.',
  plan: 'Itinerary: duration, what to combine nearby, walkability.',
  photo: 'Shots: angle, light, crowd timing—actionable lines only.',
}

const INTEREST_FOCUS_ZH = {
  history: '写可核对的事实：谁、何时、因何在此；年份无把握则留空，不编。',
  folklore: '写当地口耳相传的一面：节庆、信仰、渔港规矩，标注「传说」若难考证。',
  architecture: '写肉眼可辨：立面、材料、结构、和周边街景的对比。',
  art: '写看得见的东西：题材、风格、代表器物，不空谈「艺术价值」。',
  stories: '写轶事/人物片段，像讲给朋友；难考证的加「据说」。',
  religion: '写祭祀/信仰背景与参观礼仪，客观克制。',
  nature: '写地理/生态成因，和「站在这里能感到什么」挂钩。',
  food: '写附近吃什么、什么时段、什么味道，可步行距离。',
  photo: '写画面元素：前景/背景/线条，不要「很出片」四个字糊弄。',
  family: '写体力、遮阴、厕所/休息、推车友好度。',
}

const INTEREST_FOCUS_EN = {
  history: 'Verifiable facts: who, when, why here; leave dates empty if unsure.',
  folklore: 'Local customs and harbor lore; mark legends as legend.',
  architecture: 'What you can see: facade, materials, silhouette vs neighbors.',
  art: 'Visible works and motifs—not vague "artistic value".',
  stories: 'Anecdotes like telling a friend; mark unverified as "said to".',
  religion: 'Ritual context and etiquette, neutral tone.',
  nature: 'Geology/ecology tied to what you feel on site.',
  food: 'What to eat nearby, when, within walking distance.',
  photo: 'Foreground, lines, light—no empty "photogenic".',
  family: 'Stamina, shade, rest stops, stroller friendliness.',
}

const EXAMPLE_ZH = `
【好 headline】「侨港这一带，晚七点腥咸气最重，先找渔排再抬头看港」
【坏 headline】「侨港风情街历史文化底蕴深厚值得一游」
【好 bullet】「从主街往码头走 3 分钟，会闻到柴油混着晒网」
【坏 bullet】「这里风景优美适合拍照打卡」`

const EXAMPLE_EN = `
Good headline: "At Yiagang, the harbor smell peaks around 7pm—walk the pier before the crowds."
Bad headline: "Rich history and a must-see destination."
Good bullet: "Three minutes toward the dock: diesel and drying nets—that's the real scene."
Bad bullet: "Beautiful scenery perfect for photos."`

export function getProfileFocusInstructions(profile, language = 'zh') {
  const isEn = language === 'en'
  const goalMap = isEn ? GOAL_FOCUS_EN : GOAL_FOCUS_ZH
  const im = isEn ? INTEREST_FOCUS_EN : INTEREST_FOCUS_ZH

  const goalLine = goalMap[profile?.goal] || goalMap.learn
  const tags = profile?.interests?.length ? profile.interests : ['history']
  const interestLines = tags.map((id) => im[id]).filter(Boolean)

  return { goalLine, interestLines, profileKey: profileCacheKey(profile) }
}

const JSON_SCHEMA_ZH = `只输出纯 JSON（无 Markdown、无注释）：
{
  "headline": "一句有画面、有判断的结论（≤28字）",
  "bullets": ["可验证/可感知的要点（≤22字）", "要点2", "要点3"],
  "hook": "贴合用户目的的一句行动提示（≤24字）",
  "era": "年代/时期（简短，无把握则 \"\"）",
  "year": "代表性年份（字符串，无把握则 \"\"）",
  "tip": "最实用的一句（≤28字）",
  "tags": ["具体标签1","标签2","标签3"]
}`

const JSON_SCHEMA_EN = `Output pure JSON only (no Markdown):
{
  "headline": "One vivid verdict (≤60 chars)",
  "bullets": ["Concrete point (≤50 chars)", "Point 2", "Point 3"],
  "hook": "One action line for user goal (≤50 chars)",
  "era": "Period (short, \"\" if unsure)",
  "year": "Year string (\"\" if unsure)",
  "tip": "Most practical line (≤50 chars)",
  "tags": ["tag1","tag2","tag3"]
}`

export function buildEnrichMessages(poi, mode, profile, language = 'zh', placeDetail = null) {
  const isEn = language === 'en'
  const isDetailed = mode === 'detailed'
  const { goalLine, interestLines } = getProfileFocusInstructions(profile, language)
  const cityVoice = getCityVoiceLine(poi, language, placeDetail)
  const banned = (isEn ? BANNED_EN : BANNED_ZH).join(isEn ? '; ' : '、')
  const examples = isEn ? EXAMPLE_EN : EXAMPLE_ZH

  const bulletRule = isDetailed
    ? isEn
      ? 'bullets: 4–5 items. Each must include at least one of: distance/direction, sensory detail, local-only angle, or verifiable fact.'
      : 'bullets：4～5 条。每条至少包含：距离/方位、感官细节、本地视角或可核对事实之一。'
    : isEn
      ? 'bullets: exactly 3 items, ultra concrete.'
      : 'bullets：恰好 3 条，极度具体，禁止形容词堆砌。'

  const voiceBlock = cityVoice
    ? isEn
      ? `City voice:\n${cityVoice}\n`
      : `城市口吻：\n${cityVoice}\n`
    : ''

  const systemContent = isEn
    ? `You are a sharp local friend texting while the user walks—not Wikipedia, not a tour guide, not marketing.
${voiceBlock}User goal: ${goalLine}
Interests (priority order):
${interestLines.map((l, i) => `${i + 1}. ${l}`).join('\n')}
Banned phrases: ${banned}
${examples}
Rules: headline must pass the "would I send this to a friend?" test. No invented hours/prices. Empty era/year if unsure. ${bulletRule}
${JSON_SCHEMA_EN}`
    : `你是本地熟人在微信里发短讯，不是百科、不是导游词、不是景区宣传。
${voiceBlock}用户目的：${goalLine}
兴趣优先级：
${interestLines.map((l, i) => `${i + 1}. ${l}`).join('\n')}
禁用套话：${banned}
${examples}
规则：headline 必须像你会发给朋友的一句话；禁止编造开放时间/票价；年代无把握则 era/year 留空。${bulletRule}
${JSON_SCHEMA_ZH}`

  const goalId = profile?.goal || 'learn'
  const interestIds = (profile?.interests?.length ? profile.interests : ['history']).join(isEn ? ', ' : '、')

  let userContent = isEn
    ? `Place: ${poi.name}\nAddress: ${poi.address || 'unknown'}\nType: ${poi.type || poi.category || 'attraction'}`
    : `景点：${poi.name}\n地址：${poi.address || '未知'}\n类型：${poi.type || poi.category || '景点'}`

  userContent += isEn
    ? `\n\n[MUST] goal=${goalId}; interests=${interestIds}. Headline MUST change when goal changes. Bullets must not be interchangeable generic lines.`
    : `\n\n【必须】目的=${goalId}；兴趣=${interestIds}。换目的则 headline 必须换写法；bullets 不得三条可套用到任意景点。`

  if (placeDetail?.intro) {
    userContent += isEn
      ? `\nReference (verify on site, do not copy verbatim): ${placeDetail.intro.slice(0, 280)}`
      : `\n参考信息（勿照抄，以现场为准）：${placeDetail.intro.slice(0, 280)}`
  }

  return [
    { role: 'system', content: systemContent },
    { role: 'user', content: userContent },
  ]
}

export function formatBriefForDisplay(parsed, poi, language = 'zh') {
  const bullets = Array.isArray(parsed.bullets) ? parsed.bullets.filter(Boolean).slice(0, 5) : []
  const headline = parsed.headline || ''
  const hook = parsed.hook || ''
  const desc =
    headline || (language === 'en' ? `${poi.name} — brief unavailable` : `${poi.name} — 暂无简报`)

  return {
    headline,
    bullets,
    hook,
    desc,
    era: parsed.era || '',
    year: parsed.year || '',
    tip: parsed.tip || '',
    tags: Array.isArray(parsed.tags) && parsed.tags.length ? parsed.tags.slice(0, 4) : [],
  }
}
