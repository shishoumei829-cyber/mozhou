/** 用户来这儿想达成什么（单选） */
export const USER_GOALS = [
  { id: 'learn', icon: '◆' },
  { id: 'navigate', icon: '◇' },
  { id: 'checkin', icon: '○' },
  { id: 'plan', icon: '▣' },
  { id: 'photo', icon: '◎' },
]

/** 兴趣维度（多选，最多 3 个） */
export const INTEREST_TAGS = [
  { id: 'history', icon: '卷' },
  { id: 'folklore', icon: '俗' },
  { id: 'architecture', icon: '筑' },
  { id: 'art', icon: '艺' },
  { id: 'stories', icon: '闻' },
  { id: 'religion', icon: '礼' },
  { id: 'nature', icon: '野' },
  { id: 'food', icon: '食' },
  { id: 'photo', icon: '镜' },
  { id: 'family', icon: '亲' },
]

export const MAX_INTERESTS = 3

export const DEFAULT_PROFILE = {
  goal: 'learn',
  interests: ['history'],
  completedAt: null,
}

export function isProfileComplete(profile) {
  if (!profile?.completedAt) return false
  if (!USER_GOALS.some((g) => g.id === profile.goal)) return false
  if (!Array.isArray(profile.interests) || profile.interests.length < 1) return false
  return profile.interests.every((id) => INTEREST_TAGS.some((t) => t.id === id))
}

/** 用于缓存键：画像变化则重新生成解读 */
export function profileCacheKey(profile) {
  const goal = profile?.goal || 'learn'
  const interests = [...(profile?.interests || ['history'])].sort().join(',')
  return `${goal}|${interests}`
}
